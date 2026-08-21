import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const newspapers = await db.newspaper.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { editions: true } } },
  });

  return NextResponse.json(newspapers);
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { name, slug, logoUrl, primaryColor, active } = await req.json();

    if (!name || !slug) {
      return NextResponse.json({ error: "Name and slug are required" }, { status: 400 });
    }

    const newspaper = await db.newspaper.create({
      data: {
        name,
        slug,
        logoUrl: logoUrl || undefined,
        primaryColor: primaryColor || "#1e3a8a",
        active: active !== undefined ? active : true,
      },
    });

    return NextResponse.json(newspaper);
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json({ error: "A newspaper with this slug already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: error.message || "Failed to create newspaper" }, { status: 500 });
  }
}
