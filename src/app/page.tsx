import { db } from "@/lib/db";
import EditionCarousel from "@/components/public/EditionCarousel";
import PublicHeader from "@/components/public/Header";
import PublicFooter from "@/components/public/Footer";
import { formatDate } from "@/lib/utils";
import { Calendar, Archive } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: { date?: string };
}

export default async function HomePage({ searchParams }: PageProps) {
  const selectedDateStr = searchParams.date || formatDate(new Date(), "yyyy-MM-dd");
  const selectedDate = new Date(selectedDateStr);
  selectedDate.setHours(0, 0, 0, 0);

  // Generate last 4 dates for date-wise sections
  const dateList = Array.from({ length: 4 }, (_, i) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const dateStr = formatDate(d, "yyyy-MM-dd");
    let title = i === 0 ? "SELECTED DATE" : i === 1 ? "YESTERDAY" : formatDate(d, "dd MMM yyyy");
    return { dateObj: d, dateStr, title };
  });

  let dateWisePublications: { dateObj: Date; dateStr: string; title: string; publications: any[] }[] = [];

  try {
    for (const d of dateList) {
      const pubs = await db.publication.findMany({
        where: {
          publicationDate: d.dateObj,
          status: { in: ["PUBLISHED", "READY"] },
        },
        include: {
          edition: {
            include: { category: true },
          },
        },
        orderBy: { edition: { displayOrder: "asc" } },
      });

      if (pubs.length > 0) {
        dateWisePublications.push({
          dateObj: d.dateObj,
          dateStr: d.dateStr,
          title: d.title,
          publications: pubs,
        });
      }
    }
  } catch (err) {
    console.warn("DB query skipped during build or DB unreachable:", err);
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
      <PublicHeader />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12 pb-16 w-full">
        {dateWisePublications.length === 0 ? (
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-12 text-center max-w-lg mx-auto space-y-4 my-12">
            <Calendar className="w-12 h-12 text-amber-500 mx-auto" />
            <h3 className="text-xl font-bold text-white">
              No editions available for {formatDate(selectedDate, "MMMM dd, yyyy")}
            </h3>
            <p className="text-slate-400 text-sm">
              There are no published newspaper editions for this selected date. Select another date above or browse the archive.
            </p>
            <div className="pt-2">
              <Link
                href="/archive"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg transition uppercase tracking-wider"
              >
                <Archive className="w-4 h-4" />
                <span>Browse Digital Archive</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-12">
            {dateWisePublications.map((group) => (
              <EditionCarousel
                key={group.dateStr}
                dateTitle={group.title}
                publicationDate={group.dateObj}
                publications={group.publications}
              />
            ))}
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
