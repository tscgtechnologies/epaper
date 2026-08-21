"use client";

import Link from "next/link";
import { useState } from "react";
import { Newspaper, Calendar, Archive, Search, Menu, X, Shield, ChevronDown } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface HeaderProps {
  currentDate?: string;
  onDateChange?: (dateStr: string) => void;
}

export default function PublicHeader({ currentDate, onDateChange }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dateVal = currentDate || formatDate(new Date(), "yyyy-MM-dd");
  const displayDate = formatDate(new Date(dateVal), "EEEE, MMMM dd, yyyy");

  return (
    <header className="bg-slate-950 border-b border-slate-800/80 text-white sticky top-0 z-40 shadow-xl">
      {/* Top Utility & Date Bar */}
      <div className="bg-slate-900/90 border-b border-slate-800/60 text-slate-300 text-xs py-1.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-medium text-slate-300">
              <Calendar className="w-3.5 h-3.5 text-blue-400" />
              {displayDate}
            </span>
            <span className="hidden sm:inline text-slate-600">|</span>
            <span className="hidden sm:inline text-slate-400">Digital Replica Edition</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 bg-slate-950/80 border border-slate-800 rounded-md px-2.5 py-0.5 text-slate-300 hover:border-slate-700 transition">
              <span className="text-[11px] font-semibold text-slate-400">Date:</span>
              <input
                type="date"
                value={dateVal}
                onChange={(e) => onDateChange && onDateChange(e.target.value)}
                className="bg-transparent text-slate-200 focus:outline-none cursor-pointer font-mono text-[11px]"
              />
            </div>

            <Link
              href="/admin"
              className="flex items-center gap-1 text-slate-400 hover:text-white transition font-medium"
              title="Admin Portal"
            >
              <Shield className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Newspaper Masthead Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-4">
          {/* Logo / Masthead */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-600/30 group-hover:scale-105 transition-transform duration-300">
              <Newspaper className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-baseline">
                <span className="font-serif font-black text-2xl sm:text-3xl text-white tracking-tight">
                  NewsPaper
                </span>
                <span className="font-sans font-extrabold text-2xl sm:text-3xl text-blue-500 ml-1.5">
                  ePaper
                </span>
              </div>
              <p className="text-[11px] text-slate-400 uppercase tracking-widest font-semibold">
                Daily Digital Newspaper Replica
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-900/60 p-1.5 rounded-xl border border-slate-800/80 text-xs font-semibold text-slate-300">
            <Link
              href="/"
              className="px-4 py-2 rounded-lg hover:text-white hover:bg-slate-800 transition"
            >
              Home
            </Link>
            <Link
              href="/#main-editions"
              className="px-4 py-2 rounded-lg hover:text-white hover:bg-slate-800 transition"
            >
              Main Editions
            </Link>
            <Link
              href="/#district-editions"
              className="px-4 py-2 rounded-lg hover:text-white hover:bg-slate-800 transition"
            >
              District Editions
            </Link>
            <Link
              href="/archive"
              className="px-4 py-2 rounded-lg hover:text-white hover:bg-slate-800 transition flex items-center gap-1.5"
            >
              <Archive className="w-3.5 h-3.5 text-blue-400" />
              Archive
            </Link>
          </nav>

          {/* Mobile Menu Trigger */}
          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-400 hover:text-white bg-slate-900 rounded-lg border border-slate-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-950 border-t border-slate-800 px-4 pt-3 pb-6 space-y-4">
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs">
            <Calendar className="w-4 h-4 text-blue-400" />
            <input
              type="date"
              value={dateVal}
              onChange={(e) => {
                onDateChange && onDateChange(e.target.value);
                setMobileMenuOpen(false);
              }}
              className="bg-transparent text-slate-200 focus:outline-none w-full font-medium"
            />
          </div>

          <nav className="flex flex-col space-y-1.5 text-sm font-semibold">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 rounded-xl text-slate-300 hover:bg-slate-900 hover:text-white"
            >
              Home
            </Link>
            <Link
              href="/#main-editions"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 rounded-xl text-slate-300 hover:bg-slate-900 hover:text-white"
            >
              Main Editions
            </Link>
            <Link
              href="/#district-editions"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 rounded-xl text-slate-300 hover:bg-slate-900 hover:text-white"
            >
              District Editions
            </Link>
            <Link
              href="/archive"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 rounded-xl text-slate-300 hover:bg-slate-900 hover:text-white flex items-center gap-2"
            >
              <Archive className="w-4 h-4 text-blue-400" />
              Archive
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 rounded-xl text-blue-400 hover:bg-slate-900 flex items-center gap-2"
            >
              <Shield className="w-4 h-4" />
              Admin Portal
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
