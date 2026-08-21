"use client";

import { useState, useEffect } from "react";
import { Plus, Newspaper as NewspaperIcon, CheckCircle, XCircle } from "lucide-react";

export default function AdminNewspapersPage() {
  const [newspapers, setNewspapers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#1e3a8a");
  const [logoUrl, setLogoUrl] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchNewspapers = async () => {
    try {
      const res = await fetch("/api/admin/newspapers");
      if (res.ok) {
        const data = await res.json();
        setNewspapers(data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNewspapers();
  }, []);

  const handleNameChange = (val: string) => {
    setName(val);
    setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/newspapers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug, logoUrl, primaryColor, active: true }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create newspaper");

      setShowModal(false);
      setName("");
      setSlug("");
      fetchNewspapers();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Newspapers</h1>
          <p className="text-sm text-slate-400">Manage digital newspaper brands and styling.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg shadow-lg shadow-blue-600/20 transition"
        >
          <Plus className="w-4 h-4" />
          Add Newspaper
        </button>
      </div>

      {loading ? (
        <div className="text-slate-400 text-sm py-8">Loading newspapers...</div>
      ) : newspapers.length === 0 ? (
        <div className="bg-slate-950 p-8 text-center rounded-xl border border-slate-800 text-slate-400 text-sm">
          No newspapers found. Add your first newspaper brand.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {newspapers.map((np) => (
            <div key={np.id} className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white shadow-sm"
                    style={{ backgroundColor: np.primaryColor || "#1e3a8a" }}
                  >
                    <NewspaperIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{np.name}</h3>
                    <p className="text-xs text-slate-400 font-mono">{np.slug}</p>
                  </div>
                </div>
                {np.active ? (
                  <CheckCircle className="w-5 h-5 text-emerald-400" />
                ) : (
                  <XCircle className="w-5 h-5 text-slate-500" />
                )}
              </div>

              <div className="pt-2 border-t border-slate-900 flex justify-between items-center text-xs text-slate-400">
                <span>Editions: <strong className="text-white">{np._count?.editions || 0}</strong></span>
                <span className="flex items-center gap-1">
                  Color:
                  <span className="w-3 h-3 rounded-full border border-slate-700" style={{ backgroundColor: np.primaryColor }} />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md p-6 rounded-2xl space-y-5">
            <h2 className="text-lg font-bold text-white">Add New Newspaper</h2>

            {error && <div className="p-3 text-xs rounded bg-red-500/10 border border-red-500/20 text-red-400">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Newspaper Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  placeholder="Daily Chronicle"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Slug</label>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Primary Color</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-10 h-9 bg-transparent border-0 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm rounded-lg"
                >
                  {submitting ? "Saving..." : "Save Newspaper"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
