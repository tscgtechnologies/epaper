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
  const [zoom, setZoom] = useState(0.85);
  const [spreadMode, setSpreadMode] = useState(false);
  const [showThumbnails, setShowThumbnails] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [docTotalPages, setDocTotalPages] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Mobile initial zoom calculation
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 640) {
      setZoom(0.6);
    }
  }, []);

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
        setZoom((z) => Math.min(z + 0.2, 2.5));
      } else if (e.key === "-") {
        setZoom((z) => Math.max(z - 0.2, 0.4));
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
    if (diff > 40) {
      if (currentPage < totalPages) setCurrentPage((p) => p + 1);
    } else if (diff < -40) {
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
    <div ref={containerRef} className="flex flex-col min-h-screen bg-slate-950 text-white select-none">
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
        onZoomIn={() => setZoom((z) => Math.min(z + 0.2, 2.5))}
        onZoomOut={() => setZoom((z) => Math.max(z - 0.2, 0.4))}
        onFitWidth={() => setZoom(typeof window !== "undefined" && window.innerWidth < 640 ? 0.6 : 0.85)}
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
          pdfUrl={publication.pdfUrl}
          onPageSelect={(p) => setCurrentPage(p)}
        />

        {/* Reader Workspace Canvas Area */}
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="flex-1 overflow-auto p-2 sm:p-6 flex items-start justify-center relative bg-slate-950 min-h-[calc(100vh-120px)]"
        >
          {/* Previous Page Floating Button */}
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
            className="fixed left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 p-2 sm:p-3 rounded-full bg-slate-900/90 hover:bg-amber-500 hover:text-slate-950 border border-slate-700 text-white shadow-2xl transition disabled:opacity-0"
            title="Previous Page"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Page Rendering Area with PDF.js Canvas Engine */}
          <div
            className="flex gap-4 items-start justify-center transition-transform duration-200 pt-1 pb-16"
            style={{ transformOrigin: "top center" }}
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
            className="fixed right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 p-2 sm:p-3 rounded-full bg-slate-900/90 hover:bg-amber-500 hover:text-slate-950 border border-slate-700 text-white shadow-2xl transition disabled:opacity-0"
            title="Next Page"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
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
