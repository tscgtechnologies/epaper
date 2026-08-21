import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const dateStr = searchParams.get("date");
  const categorySlug = searchParams.get("category");
  const editionSlug = searchParams.get("edition");

  const where: any = {
    status: { in: ["PUBLISHED", "READY"] },
  };

  if (dateStr) {
    const targetDate = new Date(dateStr);
    targetDate.setHours(0, 0, 0, 0);
    where.publicationDate = targetDate;
  }

  if (editionSlug) {
    where.edition = { slug: editionSlug };
  } else if (categorySlug) {
    where.edition = { category: { slug: categorySlug } };
  }

  const publications = await db.publication.findMany({
    where,
    orderBy: [{ publicationDate: "desc" }, { edition: { displayOrder: "asc" } }],
    include: {
      edition: {
        include: { newspaper: true, category: true },
      },
    },
  });

  return NextResponse.json(publications);
}
