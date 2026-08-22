"use client";

import Link from "next/link";
import { Newspaper, Calendar, Archive, Shield } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface HeaderProps {
  currentDate?: string;
  onDateChange?: (dateStr: string) => void;
}

export default function PublicHeader({ currentDate, onDateChange }: HeaderProps) {
  const dateVal = currentDate || formatDate(new Date(), "yyyy-MM-dd");

  // Generate last 6 days for top date tabs
  const dateTabs = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = formatDate(d, "yyyy-MM-dd");
    const label = i === 0 ? "Today" : formatDate(d, "dd MMM");
    return { dateStr, label, fullDateStr: formatDate(d, "dd MMM yyyy") };
  });

  return (
    <header className="bg-slate-950 border-b border-slate-800 text-white sticky top-0 z-40 shadow-xl max-w-full overflow-x-hidden">
      {/* Top Gold Brand Banner Header (Sakshi Style) */}
      <div className="bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400 py-2.5 px-3 sm:px-6 lg:px-8 border-b border-amber-600 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2 sm:gap-3 group shrink-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-slate-950 flex items-center justify-center font-black text-amber-400 shadow-md shrink-0">
              <Newspaper className="w-4 h-4 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div className="flex items-baseline">
                <span className="font-serif font-black text-lg sm:text-3xl text-slate-950 tracking-tight">
                  NewsPaper
                </span>
                <span className="font-sans font-black text-lg sm:text-3xl text-blue-950 ml-1">
                  ePaper
                </span>
              </div>
            </div>
          </Link>

          {/* Date Selector & Admin Link */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <div className="flex items-center gap-1 bg-slate-950/90 border border-slate-800 rounded-md px-2 py-1 text-slate-200 shadow-inner">
              <Calendar className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <input
                type="date"
                value={dateVal}
                onChange={(e) => onDateChange && onDateChange(e.target.value)}
                className="bg-transparent text-slate-200 focus:outline-none cursor-pointer font-mono text-[11px] sm:text-xs font-semibold w-24 xs:w-28 sm:w-auto"
              />
            </div>

            <Link
              href="/admin"
              className="p-1.5 bg-slate-950/80 hover:bg-slate-950 rounded-md text-amber-400 border border-slate-800 transition flex items-center gap-1 text-[11px] sm:text-xs font-bold shrink-0"
              title="Admin Portal"
            >
              <Shield className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Date-Wise Top Tab Navigation Bar */}
      <div className="bg-slate-900 border-b border-slate-800 px-2 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center overflow-x-auto py-1.5 scrollbar-none select-none">
          <nav className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold w-full">
            {dateTabs.map((tab) => {
              const isActive = dateVal === tab.dateStr;
              return (
                <Link
                  key={tab.dateStr}
                  href={`/?date=${tab.dateStr}`}
                  className={`px-3 py-1.5 rounded transition whitespace-nowrap uppercase tracking-wider ${
                    isActive
                      ? "bg-amber-400 text-slate-950 font-black shadow-md"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}

            <Link
              href="/archive"
              className="px-3 py-1.5 rounded bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 border border-blue-500/30 transition whitespace-nowrap uppercase tracking-wider flex items-center gap-1 shrink-0 ml-auto"
            >
              <Archive className="w-3.5 h-3.5" />
              Archive
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
