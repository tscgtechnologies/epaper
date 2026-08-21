import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const pages = await db.publicationPage.findMany({
    where: { publicationId: params.id },
    orderBy: { pageNumber: "asc" },
  });

  return NextResponse.json(pages);
}
