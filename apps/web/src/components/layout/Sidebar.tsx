"use client";
import { useRouter, usePathname } from "next/navigation";
import { LayoutDashboard, Package, PlaneTakeoff, Users, LogOut, Archive } from "lucide-react";
import { useEffect, useState } from "react";

export function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Packages", path: "/packages", icon: Package },
    { name: "Departures", path: "/departures", icon: PlaneTakeoff },
    { name: "Bookings", path: "/bookings", icon: Users },
    { name: "Sales Vault", path: "/vault", icon: Users },
    { name: "Backoffice", path: "/backoffice", icon: Archive },
  ];

  return (
    <aside className="hidden lg:flex flex-col justify-between w-64 bg-[#0B192C] text-white shrink-0 lg:sticky lg:top-0 lg:h-screen z-30 select-none">
      <div>
        <div className="px-5 pt-6 pb-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-[17px] font-bold tracking-tight text-white flex items-center gap-2">
                <span>HARIM Kapisi</span>
              </h1>
              <p className="text-xs text-slate-400 mt-0.5 font-medium">AgencyOS</p>
            </div>
            <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30 rounded">
              2027 Ed.
            </span>
          </div>
        </div>
        <nav className="px-3 space-y-1 mt-1">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.path);
            const Icon = item.icon;
            return (
              <button key={item.name} onClick={() => router.push(item.path)} className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? "bg-[#059669] text-white shadow-sm" : "text-slate-300 hover:bg-white/5 hover:text-white"}`}>
                <Icon className={`w-4 h-4 ${isActive ? "" : "opacity-80"}`} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>
      </div>
      <div className="p-4 border-t border-slate-800/80">
        <div className="mb-3 px-1">
          <div className="text-xs font-semibold text-white">System Admin</div>
          <div className="text-[11px] text-slate-400">admin</div>
        </div>
        <button onClick={handleLogout} className="w-full py-2 px-3 rounded-lg bg-[#1E293B] hover:bg-[#283548] text-slate-200 text-xs font-medium border border-slate-700/70 transition-colors flex items-center justify-center gap-2">
          <LogOut className="w-3.5 h-3.5 text-slate-400" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
