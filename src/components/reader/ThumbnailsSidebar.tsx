"use client";

import { X } from "lucide-react";

interface ThumbnailsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  pages: any[];
  currentPage: number;
  onPageSelect: (pageNumber: number) => void;
}

export default function ThumbnailsSidebar({
  isOpen,
  onClose,
  pages,
  currentPage,
  onPageSelect,
}: ThumbnailsSidebarProps) {
  if (!isOpen) return null;

  return (
    <aside className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col h-full z-20 shrink-0">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <h3 className="font-bold text-sm text-white">Pages ({pages.length})</h3>
        <button onClick={onClose} className="p-1 hover:bg-slate-900 rounded text-slate-400 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {pages.map((page) => {
          const isSelected = page.pageNumber === currentPage;
          return (
            <button
              key={page.id || page.pageNumber}
              onClick={() => onPageSelect(page.pageNumber)}
              className={`w-full text-left rounded-xl p-2 transition border ${
                isSelected
                  ? "bg-blue-600/10 border-blue-500 ring-2 ring-blue-500/20"
                  : "bg-slate-900 border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="aspect-[3/4] bg-slate-950 rounded-lg overflow-hidden flex items-center justify-center border border-slate-800">
                {page.thumbnailUrl || page.imageUrl ? (
                  <img
                    src={page.thumbnailUrl || page.imageUrl}
                    alt={`Page ${page.pageNumber}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xs text-slate-500 font-semibold">P. {page.pageNumber}</span>
                )}
              </div>
              <div className="mt-2 text-center text-xs font-semibold text-slate-300">
                Page {page.pageNumber}
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
