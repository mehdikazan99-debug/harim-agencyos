"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { apiFetch } from "@/lib/api";
import { ArrowLeft, Plane, Download, Search, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function FlightManifestPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [pkg, setPkg] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Mock passengers (Since Vault isn't saving to DB yet)
  const passengers = [
    { id: '1', name: 'AHMED YILMAZ', passport: 'U12345678', nationality: 'TR', dob: '1985-05-12', phone: '+90 555 123 4567' },
    { id: '2', name: 'AYSE KAYA', passport: 'U11223344', nationality: 'TR', dob: '1990-08-23', phone: '+90 555 456 7890' },
    { id: '3', name: 'MEHMET DEMIR', passport: 'U87654321', nationality: 'TR', dob: '1978-11-04', phone: '+90 555 987 6543' },
  ];

  useEffect(() => {
    apiFetch(`/packages/${id}`)
      .then(setPkg)
      .catch(() => { toast.error("Failed to load"); router.push('/departures'); })
      .finally(() => setIsLoading(false));
  }, [id, router]);

  if (isLoading) return <div className="p-20 text-center flex h-screen items-center justify-center"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  if (!pkg) return null;

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      <Sidebar />
      <main className="flex-1 min-w-0 pb-24">
        <header className="bg-white border-b border-slate-200 px-8 py-4 sticky top-0 z-20 flex justify-between items-center shadow-sm">
          <div className="flex items-center gap-4">
            <button onClick={() => router.push('/departures')} className="p-2 hover:bg-slate-100 rounded-full transition"><ArrowLeft className="w-5 h-5" /></button>
            <div>
              <h2 className="text-xl font-bold text-[#0B3B2E] flex items-center gap-2"><Plane className="w-5 h-5 text-[#C59B43]" /> Flight Manifest</h2>
              <p className="text-xs text-slate-500 font-mono mt-0.5">{pkg.title} � {pkg.code}</p>
            </div>
          </div>
          <button onClick={() => toast.success("Manifest Exported")} className="px-4 py-2 text-sm font-bold text-[#0B3B2E] bg-[#C59B43] hover:bg-[#b58b36] rounded-lg flex items-center gap-2 shadow-sm">
            <Download className="w-4 h-4" /> Export Airline Manifest
          </button>
        </header>

        <div className="max-w-[1200px] mx-auto p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <p className="text-xs font-bold text-slate-500 uppercase">Package</p>
              <h3 className="text-xl font-bold text-slate-900 mt-1">{pkg.title}</h3>
              <p className="text-xs text-slate-500 mt-1">{pkg.tier} Tier</p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <p className="text-xs font-bold text-slate-500 uppercase">Total Seats</p>
              <h3 className="text-xl font-bold text-slate-900 mt-1">{passengers.length} / {pkg.targetPax}</h3>
              <p className="text-xs text-slate-500 mt-1">{pkg.targetPax - passengers.length} Seats Remaining</p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <p className="text-xs font-bold text-slate-500 uppercase">Status</p>
              <h3 className="text-xl font-bold text-slate-900 mt-1">{pkg.status}</h3>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 flex items-center gap-2"><FileText className="w-4 h-4" /> Passenger Manifest</h3>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                <tr><th className="p-4">Passenger Name</th><th className="p-4">Passport No</th><th className="p-4">Nationality</th><th className="p-4">DOB</th><th className="p-4">Phone</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {passengers.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="p-4 font-bold text-slate-900">{p.name}</td>
                    <td className="p-4 font-mono text-slate-700">{p.passport}</td>
                    <td className="p-4 font-semibold">{p.nationality}</td>
                    <td className="p-4 text-slate-600">{p.dob}</td>
                    <td className="p-4 text-slate-600">{p.phone}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
