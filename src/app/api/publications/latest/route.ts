import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const editionSlug = searchParams.get("editionSlug");

  const where: any = {
    status: { in: ["PUBLISHED", "READY"] },
  };

  if (editionSlug) {
    where.edition = { slug: editionSlug };
  }

  const latestPublication = await db.publication.findFirst({
    where,
    orderBy: { publicationDate: "desc" },
    include: {
      edition: {
        include: { newspaper: true, category: true },
      },
    },
  });

  if (!latestPublication) {
    return NextResponse.json({ error: "No published ePaper found" }, { status: 404 });
  }

  return NextResponse.json({
    publication: latestPublication,
    redirectUrl: `/epaper/${latestPublication.edition.slug}/${formatDate(latestPublication.publicationDate, "yyyy-MM-dd")}`,
  });
}
