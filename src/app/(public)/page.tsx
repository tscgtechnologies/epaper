import { db } from "@/lib/db";
import EditionCard from "@/components/public/EditionCard";
import { formatDate } from "@/lib/utils";
import { Calendar, ChevronLeft, ChevronRight, Newspaper, ArrowRight, Layers, MapPin } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: { date?: string };
}

export default async function HomePage({ searchParams }: PageProps) {
  const selectedDateStr = searchParams.date || formatDate(new Date(), "yyyy-MM-dd");
  const selectedDate = new Date(selectedDateStr);
  selectedDate.setHours(0, 0, 0, 0);

  const prevDate = new Date(selectedDate);
  prevDate.setDate(prevDate.getDate() - 1);
  const prevDateStr = formatDate(prevDate, "yyyy-MM-dd");

  const nextDate = new Date(selectedDate);
  nextDate.setDate(nextDate.getDate() + 1);
  const nextDateStr = formatDate(nextDate, "yyyy-MM-dd");

  const todayStr = formatDate(new Date(), "yyyy-MM-dd");

  let publications: any[] = [];
  try {
    publications = await db.publication.findMany({
      where: {
        publicationDate: selectedDate,
        status: { in: ["PUBLISHED", "READY"] },
      },
      include: {
        edition: {
          include: { category: true },
        },
      },
      orderBy: { edition: { displayOrder: "asc" } },
    });
  } catch (err) {
    console.warn("Database query skipped during build or DB unreachable:", err);
  }

  // Separate main vs district editions
  const mainEditions = publications.filter((p) => p.edition?.category?.slug === "main-editions");
  const districtEditions = publications.filter((p) => p.edition?.category?.slug === "district-editions");
  const otherEditions = publications.filter(
    (p) => p.edition?.category?.slug !== "main-editions" && p.edition?.category?.slug !== "district-editions"
  );

  return (
    <div className="space-y-12 pb-16">
      {/* Newspaper Hero Masthead */}
      <section className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-b border-slate-800/80 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-6 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-wider">
            <Newspaper className="w-3.5 h-3.5" />
            Digital Replica ePaper Edition
          </div>

          <h1 className="text-3xl sm:text-5xl font-serif font-black text-white tracking-tight">
            Today's <span className="font-sans text-blue-500">ePaper</span>
          </h1>

          <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto font-sans leading-relaxed">
            Read complete replica digital newspaper editions with interactive page reader, instant zoom, and full text search.
          </p>

          {/* Date Navigation Bar */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/?date=${prevDateStr}`}
              className="inline-flex items-center gap-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700/80 transition"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous Day
            </Link>

            <div className="flex items-center gap-2 px-5 py-2 bg-slate-900 border border-blue-500/40 rounded-xl text-sm text-white font-bold shadow-lg shadow-blue-500/5">
              <Calendar className="w-4 h-4 text-blue-400" />
              <span>{formatDate(selectedDate, "MMMM dd, yyyy")}</span>
            </div>

            {selectedDateStr !== todayStr && (
              <Link
                href={`/?date=${todayStr}`}
                className="px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 text-xs font-bold rounded-xl border border-blue-500/30 transition"
              >
                Today
              </Link>
            )}

            <Link
              href={`/?date=${nextDateStr}`}
              className="inline-flex items-center gap-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700/80 transition"
            >
              Next Day
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Main Section Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {publications.length === 0 ? (
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-12 text-center max-w-lg mx-auto space-y-4">
            <Calendar className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-xl font-bold text-white">No editions available for this date</h3>
            <p className="text-slate-400 text-sm">
              There are no published newspaper editions for {formatDate(selectedDate, "MMMM dd, yyyy")}.
            </p>
            <div className="pt-2">
              <Link
                href="/archive"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/20 transition"
              >
                <span>Browse Newspaper Archive</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* MAIN EDITIONS SECTION */}
            {mainEditions.length > 0 && (
              <section id="main-editions" className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white tracking-tight">MAIN EDITIONS</h2>
                      <p className="text-xs text-slate-400">State capital and major metropolitan publications</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 bg-slate-900 border border-slate-800 text-slate-300 rounded-lg">
                    {mainEditions.length} Editions
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {mainEditions.map((pub) => (
                    <EditionCard key={pub.id} publication={pub} />
                  ))}
                </div>
              </section>
            )}

            {/* DISTRICT EDITIONS SECTION */}
            {districtEditions.length > 0 && (
              <section id="district-editions" className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white tracking-tight">DISTRICT EDITIONS</h2>
                      <p className="text-xs text-slate-400">Regional and district news editions</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 bg-slate-900 border border-slate-800 text-slate-300 rounded-lg">
                    {districtEditions.length} Editions
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {districtEditions.map((pub) => (
                    <EditionCard key={pub.id} publication={pub} />
                  ))}
                </div>
              </section>
            )}

            {/* Special Editions */}
            {otherEditions.length > 0 && (
              <section className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                  <h2 className="text-2xl font-bold text-white tracking-tight">SPECIAL EDITIONS</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {otherEditions.map((pub) => (
                    <EditionCard key={pub.id} publication={pub} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
