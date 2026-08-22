"use client";

import { useEffect, useRef, useState } from "react";
import * as pdfjs from "pdfjs-dist";
import { Loader2, AlertCircle } from "lucide-react";

// Configure PDF.js worker URL for client-side rendering
if (typeof window !== "undefined" && !pdfjs.GlobalWorkerOptions.workerSrc) {
  pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;
}

interface PdfPageCanvasProps {
  pdfUrl?: string;
  pageNumber: number;
  zoom: number;
  fallbackImageUrl?: string;
  onPageLoaded?: (dimensions: { width: number; height: number }) => void;
  onDocumentLoad?: (numPages: number) => void;
}

export default function PdfPageCanvas({
  pdfUrl,
  pageNumber,
  zoom,
  fallbackImageUrl,
  onPageLoaded,
  onDocumentLoad,
}: PdfPageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const renderTaskRef = useRef<any>(null);

  useEffect(() => {
    let isMounted = true;

    async function renderPage() {
      if (!pdfUrl) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(false);

      try {
        // Cancel ongoing render task if page/zoom changes
        if (renderTaskRef.current) {
          renderTaskRef.current.cancel();
          renderTaskRef.current = null;
        }

        const loadingTask = pdfjs.getDocument(pdfUrl);
        const pdfDoc = await loadingTask.promise;

        if (!isMounted) return;

        if (onDocumentLoad && pdfDoc.numPages) {
          onDocumentLoad(pdfDoc.numPages);
        }

        const page = await pdfDoc.getPage(pageNumber);
        if (!isMounted) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const unscaledViewport = page.getViewport({ scale: 1.0 });

        // Calculate dynamic mobile fit scale so page fits 100% inside mobile phone screen
        let renderScale = 1.2 * zoom;
        if (typeof window !== "undefined" && window.innerWidth < 640) {
          const mobileScreenWidth = window.innerWidth - 16;
          renderScale = (mobileScreenWidth / unscaledViewport.width) * zoom;
        }

        const scaledViewport = page.getViewport({ scale: renderScale });

        const context = canvas.getContext("2d");
        if (!context) return;

        // Use devicePixelRatio for high-DPI crisp newspaper text
        const dpr = window.devicePixelRatio || 1;
        canvas.width = Math.floor(scaledViewport.width * dpr);
        canvas.height = Math.floor(scaledViewport.height * dpr);

        canvas.style.width = `${Math.floor(scaledViewport.width)}px`;
        canvas.style.height = `${Math.floor(scaledViewport.height)}px`;

        context.scale(dpr, dpr);

        const renderContext = {
          canvasContext: context,
          viewport: scaledViewport,
        };

        const task = page.render(renderContext);
        renderTaskRef.current = task;

        await task.promise;
        renderTaskRef.current = null;

        if (isMounted) {
          setLoading(false);
          if (onPageLoaded) {
            onPageLoaded({ width: unscaledViewport.width, height: unscaledViewport.height });
          }
        }
      } catch (err: any) {
        if (err?.name === "RenderingCancelledException") {
          return;
        }
        console.warn(`[PdfPageCanvas] Could not render client canvas for page ${pageNumber}, using fallback image:`, err);
        if (isMounted) {
          setError(true);
          setLoading(false);
        }
      }
    }

    renderPage();

    return () => {
      isMounted = false;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }
    };
  }, [pdfUrl, pageNumber, zoom]);

  if (error || !pdfUrl) {
    if (fallbackImageUrl) {
      return (
        <div className="bg-white rounded-md shadow-2xl overflow-hidden max-w-full">
          <img
            src={fallbackImageUrl}
            alt={`Page ${pageNumber}`}
            className="w-full h-auto max-h-[85vh] object-contain"
          />
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center p-8 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 gap-2">
        <AlertCircle className="w-8 h-8 text-amber-500" />
        <span className="text-xs font-medium">Page image not available</span>
      </div>
    );
  }

  return (
    <div className="relative bg-white rounded-md shadow-2xl overflow-hidden max-w-full">
      {loading && (
        <div className="absolute inset-0 z-10 bg-slate-950/60 backdrop-blur-sm flex flex-col items-center justify-center gap-2 text-white">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
          <span className="text-xs font-medium">Rendering Page {pageNumber}...</span>
        </div>
      )}
      <canvas ref={canvasRef} className="block max-w-full transition-transform duration-150" />
    </div>
  );
}
