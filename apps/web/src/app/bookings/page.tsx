"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { apiFetch } from "@/lib/api";
import { BedDouble, ArrowRight, Users, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function BookingsPage() {
  const router = useRouter();
  const [packages, setPackages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return router.push('/login');

    apiFetch('/packages')
      .then(setPackages)
      .catch(() => toast.error("Failed to load bookings"))
      .finally(() => setIsLoading(false));
  }, [router]);

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      <Sidebar />
      <main className="flex-1 p-8">
        <div className="max-w-5xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900">Bookings & Rooming</h1>
            <p className="text-sm text-slate-500">Select a departure to manage hotel room allocations</p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-slate-400" /></div>
          ) : packages.length === 0 ? (
            <div className="text-center py-20 text-slate-500">No packages found.</div>
          ) : (
            <div className="grid gap-6">
              {packages.map(pkg => (
                <div key={pkg.id} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-6">
                    <div className="w-14 h-14 rounded-full bg-[#FBF6EA] border border-[#C59B43]/30 flex items-center justify-center text-[#0B3B2E]">
                      <BedDouble className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-slate-900">{pkg.title}</h3>
                      <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
                        <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {pkg.targetPax} Pax Capacity</span>
                        <span className="font-semibold text-[#0B3B2E]">{pkg.code}</span>
                      </div>
                    </div>
                  </div>
                  <button onClick={() => router.push(`/bookings/${pkg.id}`)} className="px-4 py-2 text-sm font-bold text-white bg-[#0B3B2E] hover:bg-[#125241] rounded-lg flex items-center gap-2 transition">
                    Manage Rooming List <ArrowRight className="w-4 h-4" />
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
