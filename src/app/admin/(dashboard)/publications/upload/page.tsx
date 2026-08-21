"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Upload, FileText, CheckCircle2, AlertCircle, RefreshCw, X, Link as LinkIcon } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function UploadPage() {
  const router = useRouter();
  const [editions, setEditions] = useState<any[]>([]);
  const [loadingEditions, setLoadingEditions] = useState(true);

  const [selectedEditionId, setSelectedEditionId] = useState("");
  const [publicationDate, setPublicationDate] = useState(formatDate(new Date(), "yyyy-MM-dd"));
  const [title, setTitle] = useState("");
  const [allowDownload, setAllowDownload] = useState(true);
  const [allowSearch, setAllowSearch] = useState(true);
  
  // Mode: "file" or "drive"
  const [mode, setMode] = useState<"file" | "drive">("file");
  const [file, setFile] = useState<File | null>(null);
  const [driveUrl, setDriveUrl] = useState("");

  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    async function fetchEditions() {
      try {
        const res = await fetch("/api/admin/editions");
        if (res.ok) {
          const data = await res.json();
          const list = data.editions || [];
          setEditions(list);
          if (list.length > 0) {
            setSelectedEditionId(list[0].id);
            setTitle(`${list[0].name} - ${formatDate(new Date(), "dd MMM yyyy")}`);
          }
        }
      } finally {
        setLoadingEditions(false);
      }
    }
    fetchEditions();
  }, []);

  const handleEditionChange = (edId: string) => {
    setSelectedEditionId(edId);
    const ed = editions.find((e) => e.id === edId);
    if (ed) {
      setTitle(`${ed.name} - ${formatDate(new Date(publicationDate), "dd MMM yyyy")}`);
    }
  };

  const handleDateChange = (dateStr: string) => {
    setPublicationDate(dateStr);
    const ed = editions.find((e) => e.id === selectedEditionId);
    if (ed) {
      setTitle(`${ed.name} - ${formatDate(new Date(dateStr), "dd MMM yyyy")}`);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === "application/pdf" || droppedFile.name.toLowerCase().endsWith(".pdf")) {
        setFile(droppedFile);
        setError("");
      } else {
        setError("Invalid file type. Only PDF files are supported.");
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      if (selected.type === "application/pdf" || selected.name.toLowerCase().endsWith(".pdf")) {
        setFile(selected);
        setError("");
      } else {
        setError("Invalid file type. Only PDF files are supported.");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "file" && !file) {
      setError("Please select a PDF file to upload.");
      return;
    }
    if (mode === "drive" && !driveUrl.trim()) {
      setError("Please enter a Google Drive shared file link.");
      return;
    }

    setError("");
    setSuccessMsg("");
    setUploading(true);
    setUploadProgress(20);

    const formData = new FormData();
    formData.append("editionId", selectedEditionId);
    formData.append("publicationDate", publicationDate);
    formData.append("title", title);
    formData.append("allowDownload", String(allowDownload));
    formData.append("allowSearch", String(allowSearch));

    if (mode === "file" && file) {
      formData.append("file", file);
    } else if (mode === "drive" && driveUrl) {
      formData.append("driveUrl", driveUrl.trim());
    }

    try {
      setUploadProgress(50);
      const res = await fetch("/api/admin/publications/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      setUploadProgress(90);

      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setUploadProgress(100);
      setSuccessMsg("ePaper publication created and PDF processing initiated!");
      setFile(null);
      setDriveUrl("");

      setTimeout(() => {
        router.push("/admin/publications");
      }, 1500);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Upload / Import New ePaper</h1>
        <p className="text-sm text-slate-400">Select edition details, upload a PDF file or import a Google Drive shared link.</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-6">
          <h2 className="text-base font-semibold text-white">Publication Metadata</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Select Edition</label>
              <select
                disabled={loadingEditions}
                value={selectedEditionId}
                onChange={(e) => handleEditionChange(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500"
              >
                {editions.map((ed) => (
                  <option key={ed.id} value={ed.id}>
                    {ed.name} ({ed.category.name})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Publication Date</label>
              <input
                type="date"
                value={publicationDate}
                onChange={(e) => handleDateChange(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Publication Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500"
              placeholder="e.g. Hyderabad Main - 21 Aug 2026"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <label className="flex items-center gap-3 p-3 bg-slate-900 rounded-lg border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={allowDownload}
                onChange={(e) => setAllowDownload(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 text-blue-600 focus:ring-0 bg-slate-950"
              />
              <div>
                <span className="text-sm font-medium text-white block">Allow Public Download</span>
                <span className="text-xs text-slate-400">Users can download full PDF edition</span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 bg-slate-900 rounded-lg border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={allowSearch}
                onChange={(e) => setAllowSearch(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 text-blue-600 focus:ring-0 bg-slate-950"
              />
              <div>
                <span className="text-sm font-medium text-white block">Enable Text Search</span>
                <span className="text-xs text-slate-400">Extract and index PDF text</span>
              </div>
            </label>
          </div>
        </div>

        {/* Source Mode Tabs */}
        <div className="space-y-4">
          <div className="flex border-b border-slate-800">
            <button
              type="button"
              onClick={() => setMode("file")}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition ${
                mode === "file"
                  ? "border-blue-500 text-blue-400"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              Upload PDF File
            </button>
            <button
              type="button"
              onClick={() => setMode("drive")}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition flex items-center gap-1.5 ${
                mode === "drive"
                  ? "border-amber-500 text-amber-400"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              <LinkIcon className="w-3.5 h-3.5" />
              Import Google Drive Link
            </button>
          </div>

          {mode === "file" ? (
            /* Drag & Drop PDF Box */
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`bg-slate-950 rounded-xl border-2 border-dashed p-8 text-center transition ${
                dragActive ? "border-blue-500 bg-blue-500/5" : "border-slate-800 hover:border-slate-700"
              }`}
            >
              {file ? (
                <div className="flex items-center justify-between p-4 bg-slate-900 rounded-lg border border-slate-800 max-w-md mx-auto">
                  <div className="flex items-center gap-3 overflow-hidden text-left">
                    <FileText className="w-8 h-8 text-blue-400 shrink-0" />
                    <div className="truncate">
                      <div className="text-sm font-medium text-white truncate">{file.name}</div>
                      <div className="text-xs text-slate-400">{(file.size / (1024 * 1024)).toFixed(2)} MB</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-base font-semibold text-white">Drag and drop your newspaper PDF here</p>
                    <p className="text-xs text-slate-400 mt-1">Supports PDF files up to 100MB</p>
                  </div>
                  <div>
                    <label className="inline-flex items-center px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white text-xs font-medium rounded-lg cursor-pointer transition">
                      Browse File
                      <input type="file" accept=".pdf,application/pdf" onChange={handleFileSelect} className="hidden" />
                    </label>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Google Drive Link Input Box */
            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-3">
              <label className="block text-xs font-semibold text-amber-400 uppercase tracking-wider">
                Google Drive Shared Link
              </label>
              <input
                type="url"
                value={driveUrl}
                onChange={(e) => setDriveUrl(e.target.value)}
                placeholder="https://drive.google.com/file/d/1A2B3C4D5E6F7G8H9I/view?usp=sharing"
                className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-amber-500 font-mono"
              />
              <p className="text-xs text-slate-400">
                💡 <strong>Important</strong>: Ensure your Google Drive file sharing permission is set to <strong>"Anyone with the link can view"</strong>.
              </p>
            </div>
          )}
        </div>

        {uploading && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-slate-400 font-medium">
              <span>{mode === "drive" ? "Importing from Google Drive & Processing..." : "Uploading & Processing..."}</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div className="bg-blue-500 h-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
            </div>
          </div>
        )}

        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => router.push("/admin/publications")}
            className="px-5 py-2.5 text-sm font-medium text-slate-400 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={uploading || (mode === "file" && !file) || (mode === "drive" && !driveUrl.trim())}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium rounded-lg shadow-lg shadow-blue-600/20 transition"
          >
            {uploading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                {mode === "drive" ? "Import & Process Google Drive PDF" : "Start Upload & Processing"}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
