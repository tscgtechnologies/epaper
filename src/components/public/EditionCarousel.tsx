"use client";

import { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Calendar, Newspaper } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Edition {
  id: string;
  publicationDate: string | Date;
  title: string;
  coverImageUrl?: string | null;
  totalPages: number;
  edition: {
    name: string;
    slug: string;
    category?: {
      name: string;
    };
  };
}

interface EditionCarouselProps {
  dateTitle: string;
  publicationDate: string | Date;
  publications: Edition[];
}

export default function EditionCarousel({
  dateTitle,
  publicationDate,
  publications,
}: EditionCarouselProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -320, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 320, behavior: "smooth" });
    }
  };

  const formattedDate = formatDate(publicationDate, "EEEE, MMMM dd, yyyy");

  return (
    <div className="space-y-4">
      {/* Section Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider">
            <Calendar className="w-3.5 h-3.5" />
            {dateTitle}
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
            {formattedDate}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-medium hidden xs:inline">
            {publications.length} Editions
          </span>

          {/* Carousel Left / Right Scroll Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={scrollLeft}
              className="w-8 h-8 rounded-full bg-slate-900 hover:bg-amber-500 hover:text-slate-950 border border-slate-700 text-slate-300 flex items-center justify-center transition shadow-md"
              title="Scroll Left"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={scrollRight}
              className="w-8 h-8 rounded-full bg-slate-900 hover:bg-amber-500 hover:text-slate-950 border border-slate-700 text-slate-300 flex items-center justify-center transition shadow-md"
              title="Scroll Right"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Scrollable Carousel */}
      <div className="relative group">
        <div
          ref={scrollContainerRef}
          className="flex gap-4 overflow-x-auto pb-4 pt-1 scrollbar-none scroll-smooth select-none"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {publications.map((pub) => {
            const dateStr = formatDate(pub.publicationDate, "yyyy-MM-dd");
            const readerUrl = `/epaper/${pub.edition.slug}/${dateStr}`;

            return (
              <div
                key={pub.id}
                className="flex-none w-[170px] sm:w-[210px] bg-white border border-slate-300 rounded-lg overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 flex flex-col justify-between group/card"
              >
                <Link href={readerUrl} className="block relative aspect-[3/4.2] bg-slate-100 overflow-hidden">
                  {pub.coverImageUrl ? (
                    <img
                      src={pub.coverImageUrl}
                      alt={pub.edition.name}
                      className="w-full h-full object-cover object-top group-hover/card:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4 text-slate-400 bg-slate-100 space-y-2">
                      <Newspaper className="w-12 h-12 stroke-1 text-slate-400" />
                      <span className="text-[10px] text-center font-bold text-slate-700">
                        {pub.edition.name}
                      </span>
                    </div>
                  )}

                  {/* Read Overlay */}
                  <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover/card:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="px-3 py-1.5 bg-amber-500 text-slate-950 font-black text-xs rounded-md shadow-lg">
                      READ NOW
                    </span>
                  </div>
                </Link>

                {/* Bottom Yellow/Gold Edition Banner Title (Sakshi Style) */}
                <Link
                  href={readerUrl}
                  className="bg-amber-400 group-hover/card:bg-amber-500 px-2 py-2 text-center border-t border-amber-500/50 block transition"
                >
                  <span className="font-bold text-slate-950 text-xs sm:text-sm tracking-tight line-clamp-1 uppercase block">
                    {pub.edition.name}
                  </span>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
