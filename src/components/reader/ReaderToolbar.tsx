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
    <header className="bg-slate-950 border-b border-slate-800/90 text-white sticky top-0 z-30 shadow-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 select-none">
      {/* Left: Home & Newspaper Edition Title */}
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="p-2 text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 rounded-xl border border-slate-800 transition"
          title="Back to Home"
        >
          <Home className="w-4 h-4" />
        </Link>

        <div className="hidden sm:block border-l border-slate-800/80 pl-3">
          <h1 className="font-serif font-bold text-base text-white leading-tight">
            {publication.edition.name}
          </h1>
          <span className="text-[11px] font-sans text-slate-400 font-medium">
            {formatDate(publication.publicationDate, "EEEE, dd MMMM yyyy")}
          </span>
        </div>
      </div>

      {/* Center: Page Controls */}
      <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800/90 shadow-inner">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="p-1 text-slate-300 hover:text-white disabled:opacity-30 rounded-lg hover:bg-slate-800 transition"
          title="Previous Page (Left Arrow)"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-1.5 text-xs text-slate-300 font-semibold">
          <span className="text-slate-400 hidden xs:inline">Page</span>
          <input
            type="number"
            min={1}
            max={totalPages}
            value={currentPage}
            onChange={(e) => {
              const p = parseInt(e.target.value);
              if (p >= 1 && p <= totalPages) onPageChange(p);
            }}
            className="w-10 bg-slate-950 border border-slate-700/80 text-center font-bold text-white rounded-md px-1 py-0.5 focus:outline-none focus:border-blue-500"
          />
          <span className="text-slate-400">of {totalPages}</span>
        </div>

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="p-1 text-slate-300 hover:text-white disabled:opacity-30 rounded-lg hover:bg-slate-800 transition"
          title="Next Page (Right Arrow)"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Right: Zoom, Thumbnails, Search, Share, Download, Fullscreen */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={onToggleThumbnails}
          className={`p-2 rounded-xl border transition ${
            showThumbnails
              ? "bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-600/20"
              : "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white"
          }`}
          title="Page Thumbnails Drawer"
        >
          <Grid className="w-4 h-4" />
        </button>

        {/* Zoom Controls (Desktop) */}
        <div className="hidden md:flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl px-1.5 py-0.5">
          <button
            onClick={onZoomOut}
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition"
            title="Zoom Out (-)"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <button
            onClick={onFitWidth}
            className="px-2 py-1 text-[11px] font-mono text-slate-300 hover:text-white hover:bg-slate-800 rounded-md transition font-semibold"
            title="Fit Width / Zoom Level"
          >
            {Math.round(zoom * 100)}%
          </button>

          <button
            onClick={onZoomIn}
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition"
            title="Zoom In (+)"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>

        {/* 1-Page / 2-Page Spread Toggle (Desktop) */}
        <button
          onClick={onToggleSpread}
          className={`hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
            spreadMode
              ? "bg-blue-600/20 text-blue-400 border-blue-500/40"
              : "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800"
          }`}
          title="Toggle 2-Page Spread View"
        >
          <BookOpen className="w-3.5 h-3.5" />
          {spreadMode ? "2-Page" : "1-Page"}
        </button>

        {publication.allowSearch && (
          <button
            onClick={onOpenSearch}
            className="p-2 bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white rounded-xl transition"
            title="Search Newspaper Text"
          >
            <Search className="w-4 h-4" />
          </button>
        )}

        <button
          onClick={onOpenShare}
          className="p-2 bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white rounded-xl transition"
          title="Share Newspaper Edition"
        >
          <Share2 className="w-4 h-4" />
        </button>

        {publication.allowDownload && publication.pdfUrl && (
          <a
            href={publication.pdfUrl}
            download
            className="p-2 bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white rounded-xl transition"
            title="Download PDF Edition"
          >
            <Download className="w-4 h-4" />
          </a>
        )}

        <button
          onClick={onToggleFullscreen}
          className="p-2 bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white rounded-xl transition"
          title="Toggle Fullscreen (F)"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}
