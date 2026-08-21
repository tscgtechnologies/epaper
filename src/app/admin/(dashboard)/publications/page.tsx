"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Eye, Trash2, CheckCircle2, Clock, AlertTriangle, FileText } from "lucide-react";
import { formatDate, formatFileSize } from "@/lib/utils";

export default function AdminPublicationsPage() {
  const [publications, setPublications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPublications = async () => {
    try {
      const res = await fetch("/api/admin/publications");
      if (res.ok) {
        const data = await res.json();
        setPublications(data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublications();
  }, []);

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/publications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) fetchPublications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this publication? This action cannot be undone.")) return;
    try {
      const res = await fetch(`/api/admin/publications/${id}`, { method: "DELETE" });
      if (res.ok) fetchPublications();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Publications</h1>
          <p className="text-sm text-slate-400">View, publish, archive, and manage all uploaded newspaper editions.</p>
        </div>
        <Link
          href="/admin/publications/upload"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg shadow-lg shadow-blue-600/20 transition"
        >
          <Plus className="w-4 h-4" />
          Upload ePaper
        </Link>
      </div>

      {loading ? (
        <div className="text-slate-400 text-sm py-8">Loading publications...</div>
      ) : publications.length === 0 ? (
        <div className="bg-slate-950 p-8 text-center rounded-xl border border-slate-800 text-slate-400 text-sm">
          No publications found. Click "Upload ePaper" to upload a PDF.
        </div>
      ) : (
        <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-900 text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Publication Title</th>
                <th className="py-3 px-4">Edition</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Size</th>
                <th className="py-3 px-4">Pages</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {publications.map((pub) => (
                <tr key={pub.id} className="hover:bg-slate-900/40 transition">
                  <td className="py-3 px-4 font-medium text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                    <span className="truncate max-w-xs">{pub.title}</span>
                  </td>
                  <td className="py-3 px-4 text-slate-400">{pub.edition?.name}</td>
                  <td className="py-3 px-4 text-slate-300">{formatDate(pub.publicationDate, "dd MMM yyyy")}</td>
                  <td className="py-3 px-4 text-slate-400 text-xs">{formatFileSize(pub.pdfFileSize)}</td>
                  <td className="py-3 px-4">{pub.totalPages || "-"}</td>
                  <td className="py-3 px-4">
                    <select
                      value={pub.status}
                      onChange={(e) => handleStatusChange(pub.id, e.target.value)}
                      className={`text-xs font-medium px-2.5 py-1 rounded-lg border bg-slate-900 focus:outline-none ${
                        pub.status === "PUBLISHED"
                          ? "text-emerald-400 border-emerald-500/30"
                          : pub.status === "READY"
                          ? "text-blue-400 border-blue-500/30"
                          : pub.status === "PROCESSING"
                          ? "text-amber-400 border-amber-500/30"
                          : "text-slate-400 border-slate-700"
                      }`}
                    >
                      <option value="DRAFT">DRAFT</option>
                      <option value="READY">READY</option>
                      <option value="PUBLISHED">PUBLISHED</option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right space-x-3">
                    <Link
                      href={`/epaper/${pub.edition.slug}/${formatDate(pub.publicationDate, "yyyy-MM-dd")}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 font-medium"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View
                    </Link>
                    <button
                      onClick={() => handleDelete(pub.id)}
                      className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300 font-medium"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
