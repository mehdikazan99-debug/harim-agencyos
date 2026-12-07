"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { Sidebar } from "@/components/layout/Sidebar";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function NewPackagePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    code: "",
    title: "",
    tier: "GOLD",
    citySequence: "MAKKAH_FIRST",
    targetPax: 40
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      console.log("Submitting:", formData);
      
      const res = await apiFetch('/packages', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      
      console.log("Success response:", res);
      toast.success("Package created successfully!");
      
      // FORCE HARD RELOAD to clear Next.js cache
      window.location.href = '/packages';
      
    } catch (err: any) {
      console.error("Error creating package:", err);
      alert("Error: " + (err.message || "Failed to create package. Check terminal."));
      toast.error(err.message || "Failed to create package");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      <Sidebar />
      <main className="flex-1 p-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <button onClick={() => router.push('/packages')} className="p-2 hover:bg-slate-200 rounded-full transition">
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Create New Package</h1>
              <p className="text-sm text-slate-500">Add a new template to your catalog</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Package Code</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. PKG-UMR-001"
                  value={formData.code}
                  onChange={e => setFormData({...formData, code: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Package Tier</label>
                <select 
                  value={formData.tier}
                  onChange={e => setFormData({...formData, tier: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-500"
                >
                  <option value="GOLD">Gold</option>
                  <option value="PLATINUM">Platinum</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Package Title</label>
              <input 
                type="text" 
                required
                placeholder="e.g. Premium Umrah 2027"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Target Pax (Divisor)</label>
              <input 
                type="number" 
                required
                min="1"
                value={formData.targetPax}
                onChange={e => setFormData({...formData, targetPax: parseInt(e.target.value)})}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-500"
              />
              <p className="text-xs text-slate-500 mt-1">This divides group overhead costs (Marketing, Sheikhs, etc.)</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">City Sequence</label>
              <select 
                value={formData.citySequence}
                onChange={e => setFormData({...formData, citySequence: e.target.value})}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-500"
              >
                <option value="MAKKAH_FIRST">Makkah First</option>
                <option value="MADINAH_FIRST">Madinah First</option>
              </select>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
              <button type="button" onClick={() => router.push('/packages')} className="px-6 py-2 border border-slate-300 text-slate-700 rounded-lg font-semibold hover:bg-slate-50">
                Cancel
              </button>
              <button type="submit" disabled={isLoading} className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold flex items-center gap-2">
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {isLoading ? "Creating..." : "Create Package"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
