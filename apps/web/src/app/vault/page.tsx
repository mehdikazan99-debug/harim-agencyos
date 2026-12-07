"use client";

import { useState, useEffect } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { 
  Users, DollarSign, FileCheck, CheckCircle2, Search, 
  Plus, FileText, Download, AlertCircle, FileUp, X
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

export default function VaultPage() {
  const [pilgrims, setPilgrims] = useState<any[]>([]);
  const [packages, setPackages] = useState<any[]>([]);
  const [selectedPkgId, setSelectedPkgId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<'manifest' | 'new'>('manifest');
  const [isLoading, setIsLoading] = useState(true);
  
  // Form State
  const [form, setForm] = useState({
    channel: 'HQ Direct Retail Sale',
    room: 'DOUBLE',
    name: '', tc: '', passport: '', expiry: '', 
    gender: 'Male', mahram: '', phone: '', 
    deposit: '',
    docs: { passport: false, photo: false, contract: false, health: false }
  });

  // 1. Fetch Packages
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    apiFetch('/packages')
      .then(data => {
        setPackages(data);
        if (data.length > 0) setSelectedPkgId(data[0].id);
      })
      .catch(console.error);
  }, []);

  // 2. Fetch Bookings for selected package
  useEffect(() => {
    if (!selectedPkgId) return;
    setIsLoading(true);
    
    apiFetch(`/bookings/package/${selectedPkgId}`)
      .then((data) => {
        const mapped = data.map((b: any) => ({
          id: b.id,
          name: b.customerFirst + ' ' + b.customerLast,
          tc: b.tcKimlik || 'N/A',
          passport: b.passengers[0]?.passportNo || 'N/A',
          expiry: '2028-01-01',
          gender: 'Male',
          mahram: '',
          phone: b.phone,
          room: b.roomType,
          paid: Number(b.amountPaid),
          total: Number(b.totalAmount),
          docs: { passport: false, photo: false, contract: false, health: false },
          visa: b.passengers[0]?.visaStatus || 'DOCS_PENDING',
          files: []
        }));
        setPilgrims(mapped);
      })
      .catch(() => setPilgrims([]))
      .finally(() => setIsLoading(false));
  }, [selectedPkgId]);

  // KPIs
  const totalSold = pilgrims.length;
  const totalRevenue = pilgrims.reduce((sum, p) => sum + p.total, 0);
  const totalCollected = pilgrims.reduce((sum, p) => sum + p.paid, 0);
  const docsComplete = pilgrims.filter(p => p.docs.passport && p.docs.photo && p.docs.contract && p.docs.health).length;
  
  const currentPkg = packages.find(p => p.id === selectedPkgId);
  const maxCapacity = currentPkg ? currentPkg.targetPax : 50;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPkgId) return toast.error("Please select a package first");

    const priceMap: any = { QUAD: 1000, TRIPLE: 1800, DOUBLE: 2200, SINGLE: 3500 };
    const lockedPrice = priceMap[form.room];
    const paid = Number(form.deposit) || 0;

    try {
      await apiFetch('/bookings/vault', {
        method: 'POST',
        body: JSON.stringify({
          packageId: selectedPkgId,
          name: form.name,
          tcKimlik: form.tc,
          passportNo: form.passport,
          phone: form.phone,
          roomType: form.room,
          totalAmount: lockedPrice,
          amountPaid: paid
        })
      });

      toast.success("Pilgrim registered & saved to DB!");
      window.location.reload();
      
    } catch (err: any) {
      toast.error(err.message || "Failed to save pilgrim");
    }
  };

  const toggleDoc = (id: string, docType: string) => {
    setPilgrims(pilgrims.map(p => {
      if (p.id === id) {
        const newDocs = { ...p.docs, [docType]: !p.docs[docType as keyof typeof p.docs] };
        const allVerified = newDocs.passport && newDocs.photo && newDocs.contract && newDocs.health;
        return { ...p, docs: newDocs, visa: allVerified && p.visa === 'DOCS_PENDING' ? 'READY_FOR_NUSUK' : p.visa };
      }
      return p;
    }));
  };

  const markPaid = (id: string) => {
    setPilgrims(pilgrims.map(p => p.id === id ? { ...p, paid: p.total } : p));
    toast.success("Balance settled. Pilgrim marked as Paid in Full.");
  };

  const addMockFile = (id: string) => {
    setPilgrims(pilgrims.map(p => p.id === id ? { ...p, files: [...p.files, `new_doc_${Date.now()}.pdf`] } : p));
    toast.success("Mock file attached to vault.");
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      <Sidebar />
      <main className="flex-1 min-w-0 pb-24">
        
        <header className="bg-white border-b border-slate-200 px-8 py-4 sticky top-0 z-20 flex justify-between items-center shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-[#0B3B2E]">Sales & Pilgrim Vault</h2>
            <p className="text-xs text-slate-500 mt-0.5">Post-publish manifest, document verification & visa pipeline</p>
          </div>
          <button 
            onClick={() => setActiveTab(activeTab === 'manifest' ? 'new' : 'manifest')}
            className="px-4 py-2 bg-[#0B3B2E] hover:bg-[#125241] text-white text-sm font-bold rounded-lg flex items-center gap-2 shadow-sm transition-colors"
          >
            {activeTab === 'manifest' ? <><Plus className="w-4 h-4" /> Register New Sale</> : <><Users className="w-4 h-4" /> Back to Manifest</>}
          </button>
        </header>

        <div className="max-w-[1400px] mx-auto p-8 space-y-6">
          
          {/* KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center"><Users className="w-6 h-6 text-blue-600" /></div>
              <div><p className="text-xs font-bold text-slate-500 uppercase">Sold / Capacity</p><h3 className="text-2xl font-bold text-slate-900">{totalSold} <span className="text-sm text-slate-400">/ {maxCapacity} Seats</span></h3></div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center"><DollarSign className="w-6 h-6 text-emerald-600" /></div>
              <div><p className="text-xs font-bold text-slate-500 uppercase">Booked Revenue</p><h3 className="text-2xl font-bold text-slate-900">${totalRevenue.toLocaleString()}</h3></div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center"><DollarSign className="w-6 h-6 text-amber-600" /></div>
              <div><p className="text-xs font-bold text-slate-500 uppercase">Collected Cash</p><h3 className="text-2xl font-bold text-slate-900">${totalCollected.toLocaleString()}</h3></div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center"><FileCheck className="w-6 h-6 text-purple-600" /></div>
              <div><p className="text-xs font-bold text-slate-500 uppercase">Docs Complete</p><h3 className="text-2xl font-bold text-slate-900">{docsComplete} <span className="text-sm text-slate-400">/ {totalSold}</span></h3></div>
            </div>
          </div>

          {activeTab === 'new' ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4">
              <h3 className="text-lg font-bold text-[#0B3B2E] mb-6">New Pilgrim Registration (S-011)</h3>
              <form onSubmit={handleRegister} className="space-y-6">
                
                {/* Package Selection */}
                <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                  <label className="text-xs font-bold text-[#0B3B2E] mb-1 block">Assign to Package / Departure</label>
                  <select 
                    value={selectedPkgId} 
                    onChange={e => setSelectedPkgId(e.target.value)} 
                    className="w-full p-2 border border-slate-300 rounded-lg text-sm font-bold bg-white"
                  >
                    {packages.map(p => (
                      <option key={p.id} value={p.id}>{p.title} ({p.code})</option>
                    ))}
                  </select>
                </div>

                {/* 1. Channel & Tariff */}
                <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <div>
                    <label className="text-xs font-bold text-slate-600 mb-1 block">Sales Channel</label>
                    <select value={form.channel} onChange={e => setForm({...form, channel: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg text-sm font-semibold">
                      <option value="HQ Direct Retail Sale">HQ Direct Retail Sale</option>
                      <option value="Partner Agency (B2B)">Partner Agency (B2B)</option>
                      <option value="Pilgrim Portal Online">Pilgrim Portal Online</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600 mb-1 block">Room Occupancy Tariff (Locked)</label>
                    <select value={form.room} onChange={e => setForm({...form, room: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg text-sm font-semibold">
                      <option value="QUAD">Quad /4 ($1,000)</option>
                      <option value="TRIPLE">Triple /3 ($1,800)</option>
                      <option value="DOUBLE">Double /2 ($2,200)</option>
                      <option value="SINGLE">Single /1 ($3,500)</option>
                    </select>
                  </div>
                </div>

                {/* 2. Identity */}
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-xs font-bold text-slate-600 mb-1 block">Full Name (Passport)</label><input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg text-sm uppercase" /></div>
                  <div><label className="text-xs font-bold text-slate-600 mb-1 block">T.C. Kimlik No</label><input required value={form.tc} onChange={e => setForm({...form, tc: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg text-sm" placeholder="11 Digits" /></div>
                  <div><label className="text-xs font-bold text-slate-600 mb-1 block">Passport No</label><input required value={form.passport} onChange={e => setForm({...form, passport: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg text-sm uppercase" /></div>
                  <div><label className="text-xs font-bold text-slate-600 mb-1 block">Passport Expiry (6+ Mos)</label><input required type="date" value={form.expiry} onChange={e => setForm({...form, expiry: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg text-sm" /></div>
                  <div>
                    <label className="text-xs font-bold text-slate-600 mb-1 block">Gender / Mahram</label>
                    <select value={form.gender} onChange={e => setForm({...form, gender: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg text-sm">
                      <option value="Male">Male</option>
                      <option value="Female (With Mahram)">Female (With Mahram)</option>
                      <option value="Female (45+ Group)">Female (45+ Group)</option>
                    </select>
                  </div>
                  <div><label className="text-xs font-bold text-slate-600 mb-1 block">Mahram / Roommate Note</label><input value={form.mahram} onChange={e => setForm({...form, mahram: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg text-sm" placeholder="e.g. Spouse of Ahmed" /></div>
                </div>

                {/* 3. Payment & Docs */}
                <div className="p-4 bg-emerald-50/50 rounded-lg border border-emerald-200">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div><label className="text-xs font-bold text-slate-600 mb-1 block">Phone / WhatsApp</label><input required value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg text-sm" /></div>
                    <div><label className="text-xs font-bold text-slate-600 mb-1 block">Initial Deposit Paid ($)</label><input type="number" value={form.deposit} onChange={e => setForm({...form, deposit: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg text-sm font-bold text-emerald-700" /></div>
                  </div>
                  <label className="text-xs font-bold text-slate-600 block mb-2">Mandatory Documents Received at Sale</label>
                  <div className="flex gap-4">
                    {['passport', 'photo', 'contract', 'health'].map(doc => (
                      <label key={doc} className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                        <input type="checkbox" checked={form.docs[doc as keyof typeof form.docs]} onChange={e => setForm({...form, docs: {...form.docs, [doc]: e.target.checked}})} className="w-4 h-4 accent-emerald-600" />
                        {doc.charAt(0).toUpperCase() + doc.slice(1)}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={() => setActiveTab('manifest')} className="px-6 py-2 border border-slate-300 text-slate-700 rounded-lg font-semibold hover:bg-slate-50">Cancel</button>
                  <button type="submit" className="px-6 py-2 bg-[#0B3B2E] text-white rounded-lg font-bold shadow-sm hover:bg-[#125241]">Save & Lock Price</button>
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in">
              <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
                <div className="relative w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input type="text" placeholder="Search manifest..." className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B3B2E]" />
                </div>
                <button onClick={() => toast.success("CSV Exported")} className="px-3 py-2 border border-slate-300 text-slate-600 rounded-lg text-sm font-semibold hover:bg-slate-100 flex items-center gap-2">
                  <Download className="w-4 h-4" /> Export CSV
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="p-4">Pilgrim Identity</th>
                      <th className="p-4 text-center">Room</th>
                      <th className="p-4">Financials</th>
                      <th className="p-4 text-center">Doc Vault (1-Click)</th>
                      <th className="p-4">Visa Pipeline</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {isLoading ? (
                      <tr><td colSpan={5} className="p-8 text-center text-slate-500">Loading manifest...</td></tr>
                    ) : pilgrims.length === 0 ? (
                      <tr><td colSpan={5} className="p-8 text-center text-slate-500">No pilgrims registered yet for this package.</td></tr>
                    ) : pilgrims.map(p => {
                      const isFullyPaid = p.paid >= p.total;
                      return (
                        <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="p-4">
                            <div className="font-bold text-slate-900">{p.name}</div>
                            <div className="text-xs text-slate-500 mt-1">{p.passport} � {p.tc}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">{p.gender} {p.mahram && `� ${p.mahram}`}</div>
                          </td>
                          <td className="p-4 text-center">
                            <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md text-xs font-bold uppercase">{p.room}</span>
                          </td>
                          <td className="p-4">
                            <div className="text-xs text-slate-500">Total: <span className="font-bold text-slate-900">${p.total}</span></div>
                            <div className="text-xs text-slate-500 mt-0.5">Paid: <span className="font-bold text-emerald-600">${p.paid}</span></div>
                            {!isFullyPaid ? (
                              <button onClick={() => markPaid(p.id)} className="mt-1 text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded hover:bg-rose-100 border border-rose-200">
                                Balance: ${p.total - p.paid} (Mark Paid)
                              </button>
                            ) : (
                              <div className="mt-1 text-[10px] font-bold text-emerald-600 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Paid in Full</div>
                            )}
                          </td>
                          <td className="p-4">
                            <div className="flex gap-1.5 justify-center mb-2">
                              {['passport', 'photo', 'contract', 'health'].map(doc => (
                                <button key={doc} onClick={() => toggleDoc(p.id, doc)} className={`px-2 py-1 text-[10px] font-bold rounded border ${p.docs[doc] ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-slate-100 text-slate-400 border-slate-200 hover:bg-slate-200'}`}>
                                  {p.docs[doc] ? '? ' : ''}{doc.charAt(0).toUpperCase()}
                                </button>
                              ))}
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="text-[10px] text-slate-500 truncate max-w-[120px]">{p.files.join(', ') || 'No files'}</div>
                              <button onClick={() => addMockFile(p.id)} className="text-[10px] font-bold text-blue-600 flex items-center gap-1 hover:underline"><FileUp className="w-3 h-3" /> Add File</button>
                            </div>
                          </td>
                          <td className="p-4">
                            <select 
                              value={p.visa} 
                              onChange={(e) => setPilgrims(pilgrims.map(x => x.id === p.id ? { ...x, visa: e.target.value } : x))}
                              className={`text-[11px] font-bold rounded border px-2 py-1 outline-none w-full ${
                                p.visa === 'VISA_ISSUED' ? 'bg-emerald-50 text-emerald-700 border-emerald-300' :
                                p.visa === 'SUBMITTED' ? 'bg-blue-50 text-blue-700 border-blue-300' :
                                p.visa === 'READY_FOR_NUSUK' ? 'bg-amber-50 text-amber-700 border-amber-300' :
                                'bg-rose-50 text-rose-700 border-rose-300'
                              }`}
                            >
                              <option value="DOCS_PENDING">DOCS PENDING</option>
                              <option value="READY_FOR_NUSUK">READY FOR NUSUK</option>
                              <option value="SUBMITTED">SUBMITTED</option>
                              <option value="VISA_ISSUED">VISA ISSUED</option>
                            </select>
                            {p.docs.passport && p.docs.photo && p.docs.contract && p.docs.health && (
                              <div className="mt-2 text-[10px] font-bold text-emerald-600 bg-emerald-50 rounded px-2 py-1 text-center border border-emerald-200">? Departure Gate Ready</div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
