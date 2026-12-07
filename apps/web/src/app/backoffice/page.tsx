"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { Sidebar } from "@/components/layout/Sidebar";
import { Archive, Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";

export default function BackofficePage() {
  const router = useRouter();
  const [archived, setArchived] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchArchived = () => {
    setIsLoading(true);
    apiFetch('/packages/archived')
      .then(setArchived)
      .catch(() => toast.error("Failed to load bin"))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return router.push('/login');
    fetchArchived();
  }, [router]);

  const handleRestore = async (id: string) => {
    try {
      await apiFetch(`/packages/${id}/restore`, { method: 'PATCH' });
      toast.success("Package restored to catalog");
      fetchArchived(); // Refresh bin
    } catch (err: any) {
      toast.error("Failed to restore");
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      <Sidebar />
      <main className="flex-1 p-8">
        <div className="max-w-4xl mx-auto">
          
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-slate-200 rounded-lg flex items-center justify-center">
              <Archive className="w-5 h-5 text-slate-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Backoffice & Bin</h1>
              <p className="text-sm text-slate-500">View and restore archived packages</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                <Loader2 className="w-8 h-8 animate-spin mb-4" />
                <p>Loading bin...</p>
              </div>
            ) : archived.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-slate-500">The bin is empty.</p>
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                  <tr>
                    <th className="p-4">Package</th>
                    <th className="p-4">Code</th>
                    <th className="p-4">Tier</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {archived.map(pkg => (
                    <tr key={pkg.id} className="hover:bg-slate-50">
                      <td className="p-4 font-semibold text-slate-900">{pkg.title}</td>
                      <td className="p-4 font-mono text-slate-600">{pkg.code}</td>
                      <td className="p-4"><span className="px-2 py-1 bg-slate-100 rounded text-xs font-bold">{pkg.tier}</span></td>
                      <td className="p-4 text-right">
                        <button 
                          onClick={() => handleRestore(pkg.id)}
                          className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold rounded-lg flex items-center justify-center gap-1 ml-auto transition"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Restore
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}
