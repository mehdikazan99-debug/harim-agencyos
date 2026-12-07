"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { Sidebar } from "@/components/layout/Sidebar";
import { Plus, Package, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function PackagesPage() {
  const router = useRouter();
  const [packages, setPackages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPackages = () => {
    setIsLoading(true);
    apiFetch('/packages')
      .then(setPackages)
      .catch((err) => {
        if (err.message.includes('Unauthorized')) router.push('/login');
        else setError(err.message);
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return router.push('/login');
    fetchPackages();
  }, [router]);

  const handleDelete = async (e: React.MouseEvent, id: string, title: string) => {
    e.stopPropagation(); // Prevent navigating to builder
    if (!confirm(`Move "${title}" to the Bin?`)) return;
    
    try {
      await apiFetch(`/packages/${id}`, { method: 'DELETE' });
      toast.success("Package moved to Bin");
      fetchPackages(); // Refresh list
    } catch (err: any) {
      toast.error(err.message || "Failed to delete");
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      <Sidebar />
      <main className="flex-1 p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Packages</h1>
              <p className="text-sm text-slate-500">Manage your Hajj and Umrah templates</p>
            </div>
            <button onClick={() => router.push('/packages/new')} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-lg flex items-center gap-2 shadow-sm">
              <Plus className="w-4 h-4" /> New Package
            </button>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-32 text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin mb-4" />
              <p>Loading packages...</p>
            </div>
          ) : error ? (
            <div className="text-center py-20 border-2 border-red-200 bg-red-50 rounded-2xl">
              <p className="text-red-600 font-medium">Error loading packages</p>
              <p className="text-sm text-red-400 mt-1">{error}</p>
            </div>
          ) : packages.length === 0 ? (
            <div className="text-center py-20 border-2 border-dashed border-slate-200 rounded-2xl bg-white">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">No packages yet</h3>
              <p className="text-sm text-slate-500 mt-1 mb-6">Create your first Umrah or Hajj package to get started.</p>
              <button onClick={() => router.push('/packages/new')} className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-lg shadow-sm">
                Create Package
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {packages.map(pkg => (
                <div key={pkg.id} onClick={() => router.push(`/packages/${pkg.id}`)} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-emerald-300 transition cursor-pointer relative group">
                  
                  {/* Delete Button (Trash Icon) */}
                  <button 
                    onClick={(e) => handleDelete(e, pkg.id, pkg.title)}
                    className="absolute top-4 right-4 p-2 bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition opacity-0 group-hover:opacity-100"
                    title="Move to Bin"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-lg text-slate-900 pr-8">{pkg.title}</h3>
                      <p className="text-xs text-slate-500 font-mono mt-1">{pkg.code}</p>
                    </div>
                    <span className="px-2 py-1 bg-amber-100 text-amber-800 text-[10px] font-bold rounded">{pkg.tier}</span>
                  </div>
                  <div className="text-sm text-slate-600 space-y-1">
                    <div className="flex justify-between"><span>Target Pax:</span> <span className="font-semibold">{pkg.targetPax}</span></div>
                    <div className="flex justify-between"><span>Margin:</span> <span className="font-semibold">{pkg.marginPct}%</span></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
