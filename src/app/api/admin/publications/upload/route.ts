import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getStorageProvider } from "@/lib/storage";
import { processPublicationPdf } from "@/lib/pdf/processor";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await req.formData();
    const editionId = formData.get("editionId") as string;
    const publicationDateStr = formData.get("publicationDate") as string;
    const title = formData.get("title") as string;
    const allowDownload = formData.get("allowDownload") === "true";
    const allowSearch = formData.get("allowSearch") === "true";
    const file = formData.get("file") as File;

    if (!editionId || !publicationDateStr || !title || !file) {
      return NextResponse.json(
        { error: "Edition, publication date, title, and PDF file are required" },
        { status: 400 }
      );
    }

    if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
      return NextResponse.json({ error: "Only PDF files are supported" }, { status: 400 });
    }

    const publicationDate = new Date(publicationDateStr);
    publicationDate.setHours(0, 0, 0, 0);

    // Duplicate protection check
    const existingPub = await db.publication.findUnique({
      where: {
        unique_edition_date: {
          editionId,
          publicationDate,
        },
      },
      include: { edition: true },
    });

    if (existingPub) {
      return NextResponse.json(
        {
          error: `A publication already exists for ${existingPub.edition.name} on ${publicationDateStr}. Please edit or delete the existing record before re-uploading.`,
        },
        { status: 409 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const pdfBuffer = Buffer.from(arrayBuffer);
    const pdfFileSize = pdfBuffer.length;

    // Upload original PDF file to storage
    const storage = getStorageProvider();
    const fileKey = `publications/${editionId}/${publicationDateStr}-${Date.now()}.pdf`;
    const pdfUrl = await storage.upload(pdfBuffer, fileKey, "application/pdf");

    // Create database publication record
    const publication = await db.publication.create({
      data: {
        editionId,
        publicationDate,
        title,
        pdfUrl,
        pdfFileSize,
        status: "UPLOADING",
        allowDownload,
        allowSearch,
        publishedAt: new Date(),
      },
      include: {
        edition: true,
      },
    });

    // Asynchronously kick off PDF background processing
    processPublicationPdf(publication.id, pdfBuffer).catch((err) => {
      console.error(`[PDF Processing Error for publication ${publication.id}]:`, err);
    });

    return NextResponse.json({
      success: true,
      publicationId: publication.id,
      message: "File uploaded successfully. Processing started.",
    });
  } catch (error: any) {
    console.error("Upload API Error:", error);
    return NextResponse.json({ error: error.message || "Failed to upload publication" }, { status: 500 });
  }
}
