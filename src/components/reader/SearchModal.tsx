"use client";

import { useState } from "react";
import { Search, X, ArrowRight } from "lucide-react";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  pages: any[];
  onPageSelect: (pageNumber: number) => void;
}

export default function SearchModal({ isOpen, onClose, pages, onPageSelect }: SearchModalProps) {
  const [query, setQuery] = useState("");

  if (!isOpen) return null;

  const results = query.trim()
    ? pages.filter((page) => page.extractedText && page.extractedText.toLowerCase().includes(query.toLowerCase()))
    : [];

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-lg p-6 rounded-2xl space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg text-white flex items-center gap-2">
            <Search className="w-5 h-5 text-blue-400" />
            Search Newspaper Text
          </h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type keywords (e.g. Hyderabad, Government, Business)..."
            className="w-full bg-slate-950 border border-slate-700 text-white text-sm rounded-xl pl-9 pr-4 py-2.5 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="max-h-64 overflow-y-auto space-y-2">
          {query.trim() === "" ? (
            <div className="text-center py-6 text-slate-500 text-xs">
              Type words above to search across all pages of this ePaper.
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-6 text-slate-400 text-xs">
              No matching text found for "{query}".
            </div>
          ) : (
            results.map((page) => {
              const snippetIndex = page.extractedText.toLowerCase().indexOf(query.toLowerCase());
              const start = Math.max(0, snippetIndex - 40);
              const end = Math.min(page.extractedText.length, snippetIndex + 80);
              const snippet = page.extractedText.substring(start, end);

              return (
                <button
                  key={page.id}
                  onClick={() => {
                    onPageSelect(page.pageNumber);
                    onClose();
                  }}
                  className="w-full text-left bg-slate-950 border border-slate-800 hover:border-blue-500 p-3 rounded-xl transition space-y-1 group"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-blue-400">
                    <span>Page {page.pageNumber}</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition" />
                  </div>
                  <p className="text-xs text-slate-300 line-clamp-2">
                    ...{snippet}...
                  </p>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
