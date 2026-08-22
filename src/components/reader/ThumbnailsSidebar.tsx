"use client";

import { X, Newspaper } from "lucide-react";
import PdfPageCanvas from "./PdfPageCanvas";

interface ThumbnailsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  pages: any[];
  currentPage: number;
  pdfUrl?: string;
  onPageSelect: (pageNumber: number) => void;
}

export default function ThumbnailsSidebar({
  isOpen,
  onClose,
  pages,
  currentPage,
  pdfUrl,
  onPageSelect,
}: ThumbnailsSidebarProps) {
  if (!isOpen) return null;

  return (
    <aside className="w-56 sm:w-64 bg-slate-950 border-r border-slate-800 flex flex-col h-full z-30 shrink-0 shadow-2xl">
      <div className="p-3 sm:p-4 border-b border-slate-800 flex items-center justify-between">
        <h3 className="font-bold text-xs sm:text-sm text-white flex items-center gap-2">
          <Newspaper className="w-4 h-4 text-amber-400" />
          Page Thumbnails ({pages.length})
        </h3>
        <button
          onClick={onClose}
          className="p-1 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3 scrollbar-thin">
        {pages.map((page) => {
          const isSelected = page.pageNumber === currentPage;
          const hasImage = Boolean(page.thumbnailUrl || page.imageUrl);

          return (
            <button
              key={page.id || page.pageNumber}
              onClick={() => onPageSelect(page.pageNumber)}
              className={`w-full text-left rounded-xl p-2 transition border block group ${
                isSelected
                  ? "bg-amber-500/10 border-amber-500 ring-2 ring-amber-500/20"
                  : "bg-slate-900 border-slate-800/80 hover:border-slate-700"
              }`}
            >
              <div className="aspect-[3/4.2] bg-slate-950 rounded-lg overflow-hidden flex items-center justify-center border border-slate-800/80 relative shadow-inner">
                {hasImage ? (
                  <img
                    src={page.thumbnailUrl || page.imageUrl}
                    alt={`Page ${page.pageNumber}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                ) : pdfUrl ? (
                  <div className="w-full h-full flex items-center justify-center pointer-events-none scale-90">
                    <PdfPageCanvas
                      pdfUrl={pdfUrl}
                      pageNumber={page.pageNumber}
                      zoom={0.3}
                    />
                  </div>
                ) : (
                  <span className="text-xs text-slate-500 font-semibold">P. {page.pageNumber}</span>
                )}

                {/* Selected Badge */}
                {isSelected && (
                  <div className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 font-black text-[9px] shadow">
                    ACTIVE
                  </div>
                )}
              </div>

              <div className="mt-1.5 text-center text-xs font-bold text-slate-300 group-hover:text-amber-400 transition">
                Page {page.pageNumber}
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
