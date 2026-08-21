import Link from "next/link";
import { Newspaper } from "lucide-react";

export default function PublicFooter() {
  return (
    <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 text-xs py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white">
              <Newspaper className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-white text-sm">NewsPaper ePaper</span>
              <p className="text-slate-500 text-xs">Complete digital newspaper reading experience.</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <Link href="/" className="hover:text-white transition">Home</Link>
            <Link href="/archive" className="hover:text-white transition">Archive</Link>
            <Link href="/admin/login" className="hover:text-white transition">Admin Portal</Link>
          </div>
        </div>

        <div className="border-t border-slate-900 pt-4 flex flex-col sm:flex-row items-center justify-between text-slate-500 text-[11px]">
          <p>© {new Date().getFullYear()} NewsPaper ePaper. All rights reserved.</p>
          <p>Hostinger Node.js Ready Platform</p>
        </div>
      </div>
    </footer>
  );
}
