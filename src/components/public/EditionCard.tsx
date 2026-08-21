import Link from "next/link";
import { BookOpen, Calendar, ArrowRight, Newspaper, Layers } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface EditionCardProps {
  publication: {
    id: string;
    publicationDate: string | Date;
    title: string;
    coverImageUrl?: string | null;
    totalPages: number;
    edition: {
      name: string;
      slug: string;
      category: {
        name: string;
      };
    };
  };
}

export default function EditionCard({ publication }: EditionCardProps) {
  const dateStr = formatDate(publication.publicationDate, "yyyy-MM-dd");
  const displayDate = formatDate(publication.publicationDate, "dd MMM yyyy");
  const readerUrl = `/epaper/${publication.edition.slug}/${dateStr}`;

  return (
    <div className="group bg-slate-900 border border-slate-800 hover:border-blue-500/60 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-300 flex flex-col justify-between transform hover:-translate-y-1">
      {/* Newspaper Front Page Container */}
      <Link href={readerUrl} className="relative aspect-[3/4] bg-slate-950 block overflow-hidden p-3 pb-0 border-b border-slate-800/80">
        {/* Physical Front Page Frame */}
        <div className="w-full h-full bg-white rounded-t-lg shadow-inner overflow-hidden relative border border-slate-300/40">
          {publication.coverImageUrl ? (
            <img
              src={publication.coverImageUrl}
              alt={publication.title}
              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-slate-400 space-y-3 bg-slate-100">
              <Newspaper className="w-16 h-16 stroke-1 text-slate-400" />
              <div className="text-center space-y-1">
                <span className="text-xs font-serif font-bold text-slate-800 block">
                  {publication.edition.name}
                </span>
                <span className="text-[10px] text-slate-500 block font-sans">
                  {displayDate}
                </span>
              </div>
            </div>
          )}

          {/* Hover Overlay with Read Button */}
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-4">
            <span className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-xl flex items-center gap-2 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
              <span>Read ePaper</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          </div>
        </div>

        {/* Edition Category Badge */}
        <div className="absolute top-5 left-5 bg-slate-900/90 backdrop-blur border border-slate-700/80 px-2.5 py-1 rounded-md text-[10px] font-bold text-blue-400 uppercase tracking-wider shadow-md">
          {publication.edition.category.name}
        </div>
      </Link>

      {/* Info Section */}
      <div className="p-5 space-y-4 flex-1 flex flex-col justify-between bg-slate-900">
        <div className="space-y-2">
          <h3 className="font-bold text-white text-base group-hover:text-blue-400 transition leading-snug line-clamp-1">
            {publication.edition.name}
          </h3>
          <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Calendar className="w-3.5 h-3.5 text-blue-400" />
              {displayDate}
            </span>
            {publication.totalPages > 0 && (
              <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 bg-slate-950 px-2 py-0.5 rounded-md border border-slate-800">
                <Layers className="w-3 h-3 text-slate-500" />
                {publication.totalPages} Pages
              </span>
            )}
          </div>
        </div>

        {/* Read Now CTA */}
        <Link
          href={readerUrl}
          className="w-full py-2.5 px-4 bg-slate-800 group-hover:bg-blue-600 text-slate-200 group-hover:text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition duration-300"
        >
          <span>Read Edition</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
