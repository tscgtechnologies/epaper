import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import EPaperReader from "@/components/reader/EPaperReader";
import Link from "next/link";
import { Calendar, ArrowRight, Home, Archive } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface ReaderPageProps {
  params: {
    editionSlug: string;
    date: string;
  };
}

export default async function ReaderPage({ params }: ReaderPageProps) {
  const targetDate = new Date(params.date);
  targetDate.setHours(0, 0, 0, 0);

  const publication = await db.publication.findFirst({
    where: {
      publicationDate: targetDate,
      edition: { slug: params.editionSlug },
      status: { in: ["PUBLISHED", "READY"] },
    },
    include: {
      edition: {
        include: { newspaper: true, category: true },
      },
      pages: {
        orderBy: { pageNumber: "asc" },
      },
    },
  });

  if (!publication) {
    // Check if edition exists at all
    const edition = await db.edition.findUnique({
      where: { slug: params.editionSlug },
    });

    const latestPub = await db.publication.findFirst({
      where: {
        edition: { slug: params.editionSlug },
        status: { in: ["PUBLISHED", "READY"] },
      },
      orderBy: { publicationDate: "desc" },
    });

    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-white text-center">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md space-y-5">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto">
            <Calendar className="w-6 h-6" />
          </div>

          <h1 className="text-xl font-bold">No edition available for this date</h1>
          <p className="text-sm text-slate-400">
            {edition ? edition.name : params.editionSlug} is not published for {formatDate(targetDate, "MMMM dd, yyyy")}.
          </p>

          <div className="flex flex-col gap-3 pt-2">
            {latestPub && (
              <Link
                href={`/epaper/${params.editionSlug}/${formatDate(latestPub.publicationDate, "yyyy-MM-dd")}`}
                className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs rounded-xl shadow-lg shadow-blue-600/20 transition flex items-center justify-center gap-2"
              >
                <span>View Latest Edition ({formatDate(latestPub.publicationDate, "dd MMM yyyy")})</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}

            <Link
              href="/archive"
              className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs rounded-xl transition flex items-center justify-center gap-2"
            >
              <Archive className="w-4 h-4 text-slate-400" />
              <span>Browse Archive</span>
            </Link>

            <Link
              href="/"
              className="w-full py-2 px-4 text-slate-400 hover:text-white font-medium text-xs transition"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <EPaperReader publication={publication} pages={publication.pages} />;
}
