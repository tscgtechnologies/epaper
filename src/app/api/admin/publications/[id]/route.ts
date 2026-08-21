import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getStorageProvider } from "@/lib/storage";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const publication = await db.publication.findUnique({
    where: { id: params.id },
    include: {
      edition: {
        include: { newspaper: true, category: true },
      },
      pages: { orderBy: { pageNumber: "asc" } },
      processingJobs: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!publication) {
    return NextResponse.json({ error: "Publication not found" }, { status: 404 });
  }

  return NextResponse.json(publication);
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { status, allowDownload, allowSearch } = body;

    const publication = await db.publication.update({
      where: { id: params.id },
      data: {
        ...(status ? { status } : {}),
        ...(allowDownload !== undefined ? { allowDownload } : {}),
        ...(allowSearch !== undefined ? { allowSearch } : {}),
        ...(status === "PUBLISHED" ? { publishedAt: new Date() } : {}),
      },
    });

    return NextResponse.json(publication);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to update publication" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const publication = await db.publication.findUnique({
      where: { id: params.id },
      include: { pages: true },
    });

    if (!publication) {
      return NextResponse.json({ error: "Publication not found" }, { status: 404 });
    }

    const storage = getStorageProvider();

    // Delete stored files
    if (publication.pdfUrl) {
      await storage.delete(publication.pdfUrl);
    }
    for (const page of publication.pages) {
      if (page.imageUrl) await storage.delete(page.imageUrl);
      if (page.thumbnailUrl) await storage.delete(page.thumbnailUrl);
    }

    await db.publication.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true, message: "Publication deleted" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to delete publication" }, { status: 500 });
  }
}
