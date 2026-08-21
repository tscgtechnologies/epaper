import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import Link from "next/link";
import {
  LayoutDashboard,
  Newspaper,
  BookOpen,
  FileText,
  Upload,
  Archive,
  Settings,
  LogOut,
} from "lucide-react";
import LogoutButton from "@/components/admin/LogoutButton";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  // Allow login page access
  // Note: if user is not logged in, server side redirect handles authentication protection for admin routes
  if (!session) {
    redirect("/admin/login");
  }

  const navItems = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Upload PDF", href: "/admin/publications/upload", icon: Upload },
    { label: "Publications", href: "/admin/publications", icon: FileText },
    { label: "Editions", href: "/admin/editions", icon: BookOpen },
    { label: "Newspapers", href: "/admin/newspapers", icon: Newspaper },
    { label: "Archive", href: "/admin/archive", icon: Archive },
    { label: "Settings", href: "/admin/settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col justify-between p-4 sticky top-0 h-screen">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-2 py-3 border-b border-slate-800">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white">
              eP
            </div>
            <div>
              <h2 className="font-bold text-sm text-white leading-tight">NewsPaper ePaper</h2>
              <span className="text-xs text-blue-400 font-medium uppercase tracking-wider">Admin Panel</span>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-slate-800/60 transition font-medium"
                >
                  <Icon className="w-4 h-4 text-slate-400" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-slate-800 pt-4 space-y-3">
          <div className="px-3 py-2 bg-slate-900 rounded-lg">
            <div className="text-xs font-semibold text-slate-200">{session.name}</div>
            <div className="text-xs text-slate-400 truncate">{session.email}</div>
          </div>
          <LogoutButton />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">{children}</main>
    </div>
  );
}
