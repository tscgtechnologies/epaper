import { db } from "@/lib/db";
import { BookOpen, FileCheck, AlertTriangle, Clock, Newspaper, Plus } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let todaysCount = 0;
  let totalEditionsCount = 0;
  let totalPublicationsCount = 0;
  let processingJobsCount = 0;
  let failedJobsCount = 0;
  let recentPublications: any[] = [];

  try {
    const [tCount, edCount, pubCount, procCount, failCount, recPubs] = await Promise.all([
      db.publication.count({ where: { publicationDate: today } }),
      db.edition.count({ where: { active: true } }),
      db.publication.count(),
      db.processingJob.count({ where: { status: "PROCESSING" } }),
      db.processingJob.count({ where: { status: "FAILED" } }),
      db.publication.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { edition: { include: { category: true } } },
      }),
    ]);

    todaysCount = tCount;
    totalEditionsCount = edCount;
    totalPublicationsCount = pubCount;
    processingJobsCount = procCount;
    failedJobsCount = failCount;
    recentPublications = recPubs;
  } catch (err) {
    console.warn("Database query skipped during build or DB unreachable:", err);
  }

  const stats = [
    { label: "Today's Publications", value: todaysCount, icon: FileCheck, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
    { label: "Active Editions", value: totalEditionsCount, icon: BookOpen, color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
    { label: "Total Publications", value: totalPublicationsCount, icon: Newspaper, color: "text-purple-400 bg-purple-500/10 border-purple-500/20" },
    { label: "Processing Jobs", value: processingJobsCount, icon: Clock, color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
    { label: "Failed Jobs", value: failedJobsCount, icon: AlertTriangle, color: "text-red-400 bg-red-500/10 border-red-500/20" },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
          <p className="text-sm text-slate-400">Monitor ePaper publishing activity, status, and editions.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/publications/upload"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg shadow-lg shadow-blue-600/20 transition"
          >
            <Plus className="w-4 h-4" />
            Upload New ePaper
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div
              key={i}
              className={`p-5 rounded-xl border ${stat.color} flex flex-col justify-between space-y-3`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">{stat.label}</span>
                <Icon className="w-5 h-5 opacity-80" />
              </div>
              <div className="text-3xl font-extrabold text-white">{stat.value}</div>
            </div>
          );
        })}
      </div>

      {/* Recent Publications Table */}
      <div className="bg-slate-950 rounded-xl border border-slate-800 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Recent Publications</h2>
          <Link href="/admin/publications" className="text-xs text-blue-400 hover:text-blue-300 font-medium">
            View All
          </Link>
        </div>

        {recentPublications.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-sm">
            No publications found. Click "Upload New ePaper" to get started.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-900/60 text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Edition</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Publication Date</th>
                  <th className="py-3 px-4">Pages</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {recentPublications.map((pub) => (
                  <tr key={pub.id} className="hover:bg-slate-900/40 transition">
                    <td className="py-3 px-4 font-medium text-white">{pub.edition?.name}</td>
                    <td className="py-3 px-4 text-slate-400">{pub.edition?.category?.name}</td>
                    <td className="py-3 px-4 text-slate-300">{formatDate(pub.publicationDate, "dd MMM yyyy")}</td>
                    <td className="py-3 px-4">{pub.totalPages || "-"}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          pub.status === "PUBLISHED"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : pub.status === "READY"
                            ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                            : pub.status === "PROCESSING"
                            ? "bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        {pub.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/epaper/${pub.edition?.slug}/${formatDate(pub.publicationDate, "yyyy-MM-dd")}`}
                        target="_blank"
                        className="text-xs text-blue-400 hover:text-blue-300 font-medium"
                      >
                        Preview Reader
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
