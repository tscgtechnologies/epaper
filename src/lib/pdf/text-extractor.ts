import { createCanvas } from "@napi-rs/canvas";

// Polyfill global canvas for pdfjs-dist legacy Node.js build
if (typeof global !== "undefined" && !(global as any).Canvas) {
  try {
    const napiCanvas = require("@napi-rs/canvas");
    (global as any).Canvas = napiCanvas.Canvas;
    (global as any).Image = napiCanvas.Image;
    (global as any).ImageData = napiCanvas.ImageData;
  } catch (e) {
    // Ignore if polyfill fails
  }
}

import * as pdfjs from "pdfjs-dist/legacy/build/pdf.js";

export interface PageMetadata {
  pageNumber: number;
  width: number;
  height: number;
  extractedText: string;
}

export async function extractPDFPageMetadata(pdfBuffer: Buffer): Promise<PageMetadata[]> {
  const data = new Uint8Array(pdfBuffer);
  const loadingTask = pdfjs.getDocument({ data, disableFontFace: true });
  const pdfDoc = await loadingTask.promise;
  const totalPages = pdfDoc.numPages;

  const pages: PageMetadata[] = [];

  for (let i = 1; i <= totalPages; i++) {
    const page = await pdfDoc.getPage(i);
    const viewport = page.getViewport({ scale: 1.0 });
    const textContent = await page.getTextContent();

    const pageText = textContent.items
      .map((item: any) => item.str || "")
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    pages.push({
      pageNumber: i,
      width: viewport.width,
      height: viewport.height,
      extractedText: pageText,
    });
  }

  return pages;
}
