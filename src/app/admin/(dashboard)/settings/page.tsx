"use client";

import { useState } from "react";
import { Save, CheckCircle2 } from "lucide-react";

export default function AdminSettingsPage() {
  const [appName, setAppName] = useState("NewsPaper ePaper");
  const [primaryColor, setPrimaryColor] = useState("#1e3a8a");
  const [storageProvider, setStorageProvider] = useState("LOCAL");
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">System Settings</h1>
        <p className="text-sm text-slate-400">Configure global platform branding and active storage integrations.</p>
      </div>

      {saved && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>Settings saved successfully!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-4">
          <h2 className="text-base font-semibold text-white">Branding Configuration</h2>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Platform Name</label>
            <input
              type="text"
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Default Theme Accent Color</label>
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
                className="flex-1 bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm font-mono focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-4">
          <h2 className="text-base font-semibold text-white">File Storage Architecture</h2>
          <p className="text-xs text-slate-400">Active storage provider is dynamically loaded via environment variables.</p>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Current Active Provider</label>
            <select
              value={storageProvider}
              onChange={(e) => setStorageProvider(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="LOCAL">Local Disk Storage (public/uploads)</option>
              <option value="SUPABASE">Supabase Storage</option>
              <option value="R2">Cloudflare R2</option>
              <option value="S3">Amazon AWS S3</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg shadow-lg shadow-blue-600/20 transition"
          >
            <Save className="w-4 h-4" />
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
