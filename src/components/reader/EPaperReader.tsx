"use client";

import { useState, useEffect, useRef } from "react";
import ReaderToolbar from "./ReaderToolbar";
import ThumbnailsSidebar from "./ThumbnailsSidebar";
import SearchModal from "./SearchModal";
import ShareModal from "./ShareModal";
import PdfPageCanvas from "./PdfPageCanvas";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface EPaperReaderProps {
  publication: any;
  pages: any[];
}

export default function EPaperReader({ publication, pages }: EPaperReaderProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(1.0);
  const [spreadMode, setSpreadMode] = useState(false);
  const [showThumbnails, setShowThumbnails] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [docTotalPages, setDocTotalPages] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const totalPages = docTotalPages || (pages.length > 0 ? pages.length : publication.totalPages || 1);

  // Generate page items list for sidebar / navigation
  const pageList = pages.length > 0
    ? pages
    : Array.from({ length: totalPages }, (_, i) => ({
        id: `page-${i + 1}`,
        pageNumber: i + 1,
        imageUrl: publication.coverImageUrl || null,
        thumbnailUrl: publication.coverImageUrl || null,
      }));

  // Touch Swipe Handling
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showSearch || showShare) return;

      if (e.key === "ArrowLeft") {
        if (currentPage > 1) setCurrentPage((p) => p - 1);
      } else if (e.key === "ArrowRight") {
        if (currentPage < totalPages) setCurrentPage((p) => p + 1);
      } else if (e.key === "+" || e.key === "=") {
        setZoom((z) => Math.min(z + 0.25, 2.5));
      } else if (e.key === "-") {
        setZoom((z) => Math.max(z - 0.25, 0.5));
      } else if (e.key === "f" || e.key === "F") {
        toggleFullscreen();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentPage, totalPages, showSearch, showShare]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch((err) => console.error(err));
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch((err) => console.error(err));
      setIsFullscreen(false);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const diff = touchStartX.current - touchEndX.current;
    if (diff > 50) {
      if (currentPage < totalPages) setCurrentPage((p) => p + 1);
    } else if (diff < -50) {
      if (currentPage > 1) setCurrentPage((p) => p - 1);
    }
    touchStartX.current = 0;
    touchEndX.current = 0;
  };

  const currentPageObj = pageList.find((p) => p.pageNumber === currentPage) || pageList[currentPage - 1];
  const secondPageObj = spreadMode
    ? pageList.find((p) => p.pageNumber === currentPage + 1) || pageList[currentPage]
    : null;

  return (
    <div ref={containerRef} className="flex flex-col h-screen bg-slate-950 text-white overflow-hidden select-none">
      {/* Top Reader Toolbar */}
      <ReaderToolbar
        publication={publication}
        currentPage={currentPage}
        totalPages={totalPages}
        zoom={zoom}
        spreadMode={spreadMode}
        isFullscreen={isFullscreen}
        showThumbnails={showThumbnails}
        onPageChange={(p) => setCurrentPage(p)}
        onZoomIn={() => setZoom((z) => Math.min(z + 0.25, 2.5))}
        onZoomOut={() => setZoom((z) => Math.max(z - 0.25, 0.5))}
        onFitWidth={() => setZoom(1.0)}
        onToggleSpread={() => setSpreadMode(!spreadMode)}
        onToggleFullscreen={toggleFullscreen}
        onToggleThumbnails={() => setShowThumbnails(!showThumbnails)}
        onOpenSearch={() => setShowSearch(true)}
        onOpenShare={() => setShowShare(true)}
      />

      <div className="flex-1 flex overflow-hidden relative">
        {/* Thumbnails Sidebar Drawer */}
        <ThumbnailsSidebar
          isOpen={showThumbnails}
          onClose={() => setShowThumbnails(false)}
          pages={pageList}
          currentPage={currentPage}
          onPageSelect={(p) => setCurrentPage(p)}
        />

        {/* Reader Workspace Canvas Area */}
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="flex-1 overflow-auto p-4 sm:p-8 flex items-center justify-center relative bg-slate-950"
        >
          {/* Previous Page Floating Button */}
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-10 p-3 rounded-full bg-slate-900/80 hover:bg-blue-600 border border-slate-800 text-white shadow-2xl transition disabled:opacity-0"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Page Rendering Area with PDF.js Canvas Engine */}
          <div
            className="flex gap-4 items-center justify-center transition-transform duration-200"
            style={{ transformOrigin: "center center" }}
          >
            <PdfPageCanvas
              pdfUrl={publication.pdfUrl}
              pageNumber={currentPage}
              zoom={zoom}
              fallbackImageUrl={currentPageObj?.imageUrl || currentPageObj?.thumbnailUrl || publication.coverImageUrl}
              onDocumentLoad={(numPages) => setDocTotalPages(numPages)}
            />

            {spreadMode && currentPage < totalPages && (
              <PdfPageCanvas
                pdfUrl={publication.pdfUrl}
                pageNumber={currentPage + 1}
                zoom={zoom}
                fallbackImageUrl={secondPageObj?.imageUrl || secondPageObj?.thumbnailUrl}
              />
            )}
          </div>

          {/* Next Page Floating Button */}
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-10 p-3 rounded-full bg-slate-900/80 hover:bg-blue-600 border border-slate-800 text-white shadow-2xl transition disabled:opacity-0"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Modals */}
      <SearchModal
        isOpen={showSearch}
        onClose={() => setShowSearch(false)}
        pages={pageList}
        onPageSelect={(p) => setCurrentPage(p)}
      />

      <ShareModal
        isOpen={showShare}
        onClose={() => setShowShare(false)}
        title={publication.title}
      />
    </div>
  );
}
