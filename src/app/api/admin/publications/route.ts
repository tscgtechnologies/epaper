import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const editionId = searchParams.get("editionId");

  const where: any = {};
  if (status) where.status = status;
  if (editionId) where.editionId = editionId;

  const publications = await db.publication.findMany({
    where,
    orderBy: { publicationDate: "desc" },
    include: {
      edition: {
        include: {
          newspaper: true,
          category: true,
        },
      },
      processingJobs: {
        take: 1,
        orderBy: { createdAt: "desc" },
      },
    },
  });

  return NextResponse.json(publications);
}
