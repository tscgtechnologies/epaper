import { db } from "@/lib/db";
import EditionCard from "@/components/public/EditionCard";
import { formatDate } from "@/lib/utils";
import { Archive as ArchiveIcon, Search, Calendar, ArrowRight } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface ArchivePageProps {
  searchParams: {
    date?: string;
    edition?: string;
    category?: string;
    state?: string;
    district?: string;
  };
}

export default async function ArchivePage({ searchParams }: ArchivePageProps) {
  let editions: any[] = [];
  let categories: any[] = [];
  let publications: any[] = [];

  try {
    const [edRes, catRes] = await Promise.all([
      db.edition.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
      db.editionCategory.findMany({ orderBy: { displayOrder: "asc" } }),
    ]);
    editions = edRes;
    categories = catRes;

    const where: any = {
      status: { in: ["PUBLISHED", "READY"] },
    };

    if (searchParams.date) {
      const d = new Date(searchParams.date);
      d.setHours(0, 0, 0, 0);
      where.publicationDate = d;
    }

    if (searchParams.edition) {
      where.edition = { slug: searchParams.edition };
    } else if (searchParams.category) {
      where.edition = { category: { slug: searchParams.category } };
    }

    if (searchParams.state) {
      where.edition = { ...where.edition, state: searchParams.state };
    }

    if (searchParams.district) {
      where.edition = { ...where.edition, district: searchParams.district };
    }

    publications = await db.publication.findMany({
      where,
      orderBy: { publicationDate: "desc" },
      take: 40,
      include: {
        edition: {
          include: { newspaper: true, category: true },
        },
      },
    });
  } catch (err) {
    console.warn("DB query skipped during build or DB unreachable:", err);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-1">
          <ArchiveIcon className="w-4 h-4" />
          ePaper Newspaper Archive
        </div>
        <h1 className="text-3xl font-extrabold text-white">Digital Archive</h1>
        <p className="text-slate-400 text-sm mt-1">
          Search and read past newspaper editions by date, location, or edition type.
        </p>
      </div>

      {/* Filter Toolbar */}
      <form method="GET" action="/archive" className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Publication Date</label>
            <input
              type="date"
              name="date"
              defaultValue={searchParams.date || ""}
              className="w-full bg-slate-950 border border-slate-700 text-white rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Edition</label>
            <select
              name="edition"
              defaultValue={searchParams.edition || ""}
              className="w-full bg-slate-950 border border-slate-700 text-white rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
            >
              <option value="">All Editions</option>
              {editions.map((ed) => (
                <option key={ed.id} value={ed.slug}>
                  {ed.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Category</label>
            <select
              name="category"
              defaultValue={searchParams.category || ""}
              className="w-full bg-slate-950 border border-slate-700 text-white rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end gap-2">
            <button
              type="submit"
              className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs rounded-lg transition shadow-md shadow-blue-600/20 flex items-center justify-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" />
              Filter Archive
            </button>
            <Link
              href="/archive"
              className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg transition"
            >
              Reset
            </Link>
          </div>
        </div>
      </form>

      {/* Results Grid */}
      {publications.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-12 text-center max-w-lg mx-auto space-y-4">
          <Calendar className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-xl font-bold text-white">No editions are available for this filter</h3>
          <p className="text-slate-400 text-sm">
            We couldn't find any newspaper editions matching your selected search criteria.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/20 transition"
            >
              <span>View Today's Latest Edition</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-xs text-slate-400 font-medium">
            Showing <strong className="text-white">{publications.length}</strong> archived editions
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {publications.map((pub) => (
              <EditionCard key={pub.id} publication={pub} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
