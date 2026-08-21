import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [editions, newspapers, categories] = await Promise.all([
    db.edition.findMany({
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      include: {
        newspaper: true,
        category: true,
      },
    }),
    db.newspaper.findMany({ where: { active: true } }),
    db.editionCategory.findMany({ orderBy: { displayOrder: "asc" } }),
  ]);

  return NextResponse.json({ editions, newspapers, categories });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { name, slug, newspaperId, categoryId, state, district, city, displayOrder, active } = await req.json();

    if (!name || !slug || !newspaperId || !categoryId) {
      return NextResponse.json(
        { error: "Name, slug, newspaperId, and categoryId are required" },
        { status: 400 }
      );
    }

    const edition = await db.edition.create({
      data: {
        name,
        slug,
        newspaperId,
        categoryId,
        state: state || undefined,
        district: district || undefined,
        city: city || undefined,
        displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0,
        active: active !== undefined ? active : true,
      },
    });

    return NextResponse.json(edition);
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json({ error: "An edition with this slug already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: error.message || "Failed to create edition" }, { status: 500 });
  }
}
