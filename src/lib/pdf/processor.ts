import { createCanvas } from "@napi-rs/canvas";

// Polyfill global canvas for pdfjs-dist legacy Node.js build
if (typeof global !== "undefined" && !(global as any).Canvas) {
  try {
    const napiCanvas = require("@napi-rs/canvas");
    (global as any).Canvas = napiCanvas.Canvas;
    (global as any).Image = napiCanvas.Image;
    (global as any).ImageData = napiCanvas.ImageData;
  } catch (e) {
    // Ignore
  }
}

import { db } from "@/lib/db";
import { getStorageProvider } from "@/lib/storage";
import { extractPDFPageMetadata } from "./text-extractor";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.js";

export async function processPublicationPdf(publicationId: string, pdfBuffer: Buffer) {
  const storage = getStorageProvider();

  // Create processing job record
  const job = await db.processingJob.create({
    data: {
      publicationId,
      status: "PROCESSING",
      progress: 5,
      currentStep: "Initializing PDF processing",
    },
  });

  try {
    // Step 1: Extract PDF Page metadata & text
    await db.processingJob.update({
      where: { id: job.id },
      data: { progress: 15, currentStep: "Extracting PDF text and dimensions" },
    });

    const pageMetaList = await extractPDFPageMetadata(pdfBuffer);
    const totalPages = pageMetaList.length;

    await db.publication.update({
      where: { id: publicationId },
      data: { totalPages },
    });

    // Step 2: Render thumbnails for each page
    const data = new Uint8Array(pdfBuffer);
    const pdfDoc = await pdfjs.getDocument({ data, disableFontFace: true }).promise;

    let coverImageUrl = "";

    for (let i = 0; i < pageMetaList.length; i++) {
      const pageMeta = pageMetaList[i];
      const pageNum = pageMeta.pageNumber;

      const progressPercent = Math.min(20 + Math.round(((i + 1) / totalPages) * 75), 95);
      await db.publication.update({
        where: { id: publicationId },
        data: {
          totalPages,
        },
      });

      await db.processingJob.update({
        where: { id: job.id },
        data: {
          progress: progressPercent,
          currentStep: `Rendering page ${pageNum} of ${totalPages}`,
        },
      });

      let pageImgUrl = "";
      let thumbImgUrl = "";

      try {
        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = createCanvas(Math.floor(viewport.width), Math.floor(viewport.height));
        const context = canvas.getContext("2d");

        const renderContext = {
          canvasContext: context as any,
          viewport: viewport,
        };

        await page.render(renderContext).promise;
        const imgBuffer = canvas.toBuffer("image/jpeg");

        const imgFilename = `publications/${publicationId}/page-${pageNum}.jpg`;
        pageImgUrl = await storage.upload(imgBuffer, imgFilename, "image/jpeg");

        // Generate smaller thumbnail for page 1 / sidebar
        const thumbViewport = page.getViewport({ scale: 0.4 });
        const thumbCanvas = createCanvas(Math.floor(thumbViewport.width), Math.floor(thumbViewport.height));
        const thumbContext = thumbCanvas.getContext("2d");

        await page.render({
          canvasContext: thumbContext as any,
          viewport: thumbViewport,
        }).promise;
        const thumbBuffer = thumbCanvas.toBuffer("image/jpeg");

        const thumbFilename = `publications/${publicationId}/page-${pageNum}-thumb.jpg`;
        thumbImgUrl = await storage.upload(thumbBuffer, thumbFilename, "image/jpeg");
      } catch (renderError) {
        console.warn(`[PDFProcessor] Could not render image for page ${pageNum}:`, renderError);
      }

      if (pageNum === 1) {
        coverImageUrl = thumbImgUrl || pageImgUrl;
      }

      // Upsert publication page in DB
      await db.publicationPage.upsert({
        where: {
          publicationId_pageNumber: {
            publicationId,
            pageNumber: pageNum,
          },
        },
        update: {
          imageUrl: pageImgUrl,
          thumbnailUrl: thumbImgUrl,
          width: pageMeta.width,
          height: pageMeta.height,
          extractedText: pageMeta.extractedText,
        },
        create: {
          publicationId,
          pageNumber: pageNum,
          imageUrl: pageImgUrl,
          thumbnailUrl: thumbImgUrl,
          width: pageMeta.width,
          height: pageMeta.height,
          extractedText: pageMeta.extractedText,
        },
      });
    }

    // Step 3: Complete processing
    await db.publication.update({
      where: { id: publicationId },
      data: {
        coverImageUrl: coverImageUrl || undefined,
        status: "READY",
      },
    });

    await db.processingJob.update({
      where: { id: job.id },
      data: {
        status: "READY",
        progress: 100,
        currentStep: "Complete",
        completedAt: new Date(),
      },
    });

    return { success: true, totalPages };
  } catch (error: any) {
    console.error("[PDFProcessor] Error processing publication PDF:", error);

    await db.publication.update({
      where: { id: publicationId },
      data: { status: "FAILED" },
    });

    await db.processingJob.update({
      where: { id: job.id },
      data: {
        status: "FAILED",
        errorMessage: error?.message || "Unknown error during PDF processing",
        completedAt: new Date(),
      },
    });

    throw error;
  }
}
