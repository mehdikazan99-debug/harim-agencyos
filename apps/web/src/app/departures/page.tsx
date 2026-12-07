"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { apiFetch } from "@/lib/api";
import { Plane, Users, Calendar, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function DeparturesPage() {
  const router = useRouter();
  const [packages, setPackages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return router.push('/login');

    apiFetch('/packages')
      .then(setPackages)
      .catch(() => toast.error("Failed to load departures"))
      .finally(() => setIsLoading(false));
  }, [router]);

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      <Sidebar />
      <main className="flex-1 p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Departures (Flight Manifests)</h1>
              <p className="text-sm text-slate-500">Select a package to view its airline manifest</p>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-slate-400" /></div>
          ) : packages.length === 0 ? (
            <div className="text-center py-20 text-slate-500">No packages found. Create a package first.</div>
          ) : (
            <div className="grid gap-6">
              {packages.map(pkg => (
                <div key={pkg.id} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition flex items-center justify-between">
                  <div className="flex items-center gap-6">
                    <div className="w-14 h-14 rounded-full flex items-center justify-center bg-emerald-50 text-emerald-600">
                      <Plane className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-slate-900">{pkg.title}</h3>
                      <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {pkg.code}</span>
                        <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> Target: {pkg.targetPax} Seats</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">{pkg.status}</span>
                      </div>
                    </div>
                  </div>
                  <button onClick={() => router.push(`/departures/${pkg.id}`)} className="px-4 py-2 text-sm font-bold text-[#0B3B2E] bg-[#FBF6EA] hover:bg-[#C59B43]/20 border border-[#C59B43]/50 rounded-lg flex items-center gap-2 transition">
                    Flight Manifest <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
