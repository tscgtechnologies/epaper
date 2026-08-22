"use client";

import Link from "next/link";
import {
  Home,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Grid,
  Search,
  Share2,
  Download,
  BookOpen,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

interface ReaderToolbarProps {
  publication: {
    title: string;
    publicationDate: string | Date;
    totalPages: number;
    allowDownload: boolean;
    allowSearch: boolean;
    pdfUrl: string;
    edition: {
      name: string;
    };
  };
  currentPage: number;
  totalPages: number;
  zoom: number;
  spreadMode: boolean;
  isFullscreen: boolean;
  showThumbnails: boolean;
  onPageChange: (page: number) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitWidth: () => void;
  onToggleSpread: () => void;
  onToggleFullscreen: () => void;
  onToggleThumbnails: () => void;
  onOpenSearch: () => void;
  onOpenShare: () => void;
}

export default function ReaderToolbar({
  publication,
  currentPage,
  totalPages,
  zoom,
  spreadMode,
  isFullscreen,
  showThumbnails,
  onPageChange,
  onZoomIn,
  onZoomOut,
  onFitWidth,
  onToggleSpread,
  onToggleFullscreen,
  onToggleThumbnails,
  onOpenSearch,
  onOpenShare,
}: ReaderToolbarProps) {
  return (
    <header className="bg-slate-950 border-b border-slate-800 text-white sticky top-0 z-30 shadow-xl px-2 sm:px-4 py-1.5 flex items-center justify-between gap-1 sm:gap-3 select-none max-w-full overflow-hidden">
      {/* Left: Home & Edition Title */}
      <div className="flex items-center gap-1.5 shrink-0">
        <Link
          href="/"
          className="p-1.5 text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 rounded-md border border-slate-800 transition shrink-0"
          title="Back to Home"
        >
          <Home className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </Link>

        <div className="border-l border-slate-800 pl-1.5 max-w-[90px] xs:max-w-[140px] sm:max-w-none truncate">
          <h1 className="font-serif font-bold text-[11px] sm:text-base text-white leading-tight truncate">
            {publication.edition.name}
          </h1>
          <span className="text-[9px] sm:text-[11px] font-sans text-slate-400 font-medium block truncate hidden xs:block">
            {formatDate(publication.publicationDate, "dd MMM yyyy")}
          </span>
        </div>
      </div>

      {/* Center: Page Controls */}
      <div className="flex items-center gap-0.5 sm:gap-1 bg-slate-900 px-1.5 py-0.5 rounded-md border border-slate-800 shadow-inner shrink-0">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="p-1 text-slate-300 hover:text-white disabled:opacity-30 rounded hover:bg-slate-800 transition"
          title="Previous Page"
        >
          <ChevronLeft className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
        </button>

        <div className="flex items-center gap-0.5 text-[11px] sm:text-xs text-slate-300 font-semibold">
          <input
            type="number"
            min={1}
            max={totalPages}
            value={currentPage}
            onChange={(e) => {
              const p = parseInt(e.target.value);
              if (p >= 1 && p <= totalPages) onPageChange(p);
            }}
            className="w-7 sm:w-10 bg-slate-950 border border-slate-700/80 text-center font-bold text-white rounded px-0.5 py-0.5 focus:outline-none focus:border-amber-500 text-[11px]"
          />
          <span className="text-slate-400 text-[10px] sm:text-xs">/ {totalPages}</span>
        </div>

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="p-1 text-slate-300 hover:text-white disabled:opacity-30 rounded hover:bg-slate-800 transition"
          title="Next Page"
        >
          <ChevronRight className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
        </button>
      </div>

      {/* Right: Zoom, Thumbnails, Search, Share */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={onToggleThumbnails}
          className={`p-1.5 rounded-md border transition ${
            showThumbnails
              ? "bg-amber-500 text-slate-950 border-amber-400 shadow-md font-bold"
              : "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white"
          }`}
          title="Thumbnails Drawer"
        >
          <Grid className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>

        {/* Zoom Controls */}
        <div className="flex items-center gap-0.5 bg-slate-900 border border-slate-800 rounded-md px-1 py-0.5">
          <button
            onClick={onZoomOut}
            className="p-1 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition"
            title="Zoom Out"
          >
            <ZoomOut className="w-3 h-3 sm:w-4 sm:h-4" />
          </button>

          <button
            onClick={onFitWidth}
            className="px-1 py-0.5 text-[9px] sm:text-[11px] font-mono text-slate-300 hover:text-white hover:bg-slate-800 rounded transition font-bold hidden xs:inline-block"
            title="Fit Width"
          >
            {Math.round(zoom * 100)}%
          </button>

          <button
            onClick={onZoomIn}
            className="p-1 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition"
            title="Zoom In"
          >
            <ZoomIn className="w-3 h-3 sm:w-4 sm:h-4" />
          </button>
        </div>

        {/* 1-Page / 2-Page Spread Toggle (Tablet/Desktop) */}
        <button
          onClick={onToggleSpread}
          className={`hidden md:flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold border transition ${
            spreadMode
              ? "bg-amber-500/20 text-amber-400 border-amber-500/40"
              : "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800"
          }`}
          title="Toggle 2-Page Spread"
        >
          <BookOpen className="w-3.5 h-3.5" />
          {spreadMode ? "2-Page" : "1-Page"}
        </button>

        {publication.allowSearch && (
          <button
            onClick={onOpenSearch}
            className="p-1.5 bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white rounded-md transition"
            title="Search Text"
          >
            <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        )}

        <button
          onClick={onOpenShare}
          className="p-1.5 bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white rounded-md transition"
          title="Share Edition"
        >
          <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>

        {publication.allowDownload && publication.pdfUrl && (
          <a
            href={publication.pdfUrl}
            download
            className="hidden sm:flex p-1.5 bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white rounded-md transition"
            title="Download PDF"
          >
            <Download className="w-4 h-4" />
          </a>
        )}

        <button
          onClick={onToggleFullscreen}
          className="hidden sm:flex p-1.5 bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white rounded-md transition"
          title="Fullscreen"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}
