"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { Sidebar } from "@/components/layout/Sidebar";
import { 
  ArrowLeft, Plus, Trash2, ArrowLeftRight, CheckCircle2, 
  Plane, Sparkles, MapPin, CalendarDays, X
} from "lucide-react";
import { toast } from "sonner";

const QUICK_SERVICES = [
  { label: "Inbound Transfer", desc: "Airport to Hotel Transfer", cat: "TRANSFER", step: "Arrival Transfer" },
  { label: "City Transfer", desc: "Intercity Hotel Transfer", cat: "TRANSFER", step: "Transit to next city" },
  { label: "Outbound Transfer", desc: "Hotel to Airport Transfer", cat: "TRANSFER", step: "Departure Transfer" },
  { label: "Sheikh (Religious)", desc: "Sheikh Expenses", cat: "GUIDE_STAFF", step: "Religious Guidance" },
  { label: "Tour Guide", desc: "Guide Expenses", cat: "GUIDE_STAFF", step: "Tour Guidance" },
  { label: "Breakfast & Dinner (HB)", desc: "Half Board Meals", cat: "CATERING", step: "Breakfast & Dinner" },
  { label: "Breakfast Only (BB)", desc: "Bed & Breakfast", cat: "CATERING", step: "Breakfast" },
  { label: "Welcome Party", desc: "Welcome party", cat: "OTHER", step: "Welcome gathering" },
  { label: "Madinah Ziyarat", desc: "Madinah Ziyarat", cat: "ZIYARAT", step: "Visit historical sites" },
  { label: "Makkah Ziyarat", desc: "Makkah Ziyarat", cat: "ZIYARAT", step: "Visit Makkah sites" },
  { label: "Taif Trip", desc: "Taif Trip", cat: "ZIYARAT", step: "Excursion to Taif" },
  { label: "Miqat / Umrah", desc: "Miqat, Secondary Umrah", cat: "OTHER", step: "Umrah from Aisha Mosque" },
];

export default function PackageBuilderPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [pkg, setPkg] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [fxSAR, setFxSAR] = useState(3.70);
  const [fxTRY, setFxTRY] = useState(31.00);
  const [paxDivisor, setPaxDivisor] = useState(50);
  const [firstCity, setFirstCity] = useState<'MADINAH' | 'MAKKAH'>('MADINAH');
  const [startDate, setStartDate] = useState('2027-01-17');
  
  // INDEPENDENT STATE FOR EACH ROOM TYPE
  const [markupPcts, setMarkupPcts] = useState({ quad: 12, triple: 12, double: 12, single: 12 });
  const [fixedFees, setFixedFees] = useState({ quad: 50, triple: 50, double: 50, single: 50 });

  const [totalTripNights, setTotalTripNights] = useState(14);
  const [flight, setFlight] = useState({ airline: 'Turkish Airlines', route: 'IST → MED / JED → IST', cost: 1463, currency: 'SAR' });
  
  const [hotelLegs, setHotelLegs] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);

  const fmtUSD = (v: number) => '$' + (v || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtTRY = (v: number) => '₺' + ((v || 0) * fxTRY).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const toUSD = (amount: number, currency: string) => {
    if (currency === 'USD') return amount;
    if (currency === 'SAR') return amount / fxSAR;
    if (currency === 'TRY') return amount / fxTRY;
    return amount;
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return router.push('/login');

    apiFetch(`/packages/${id}`)
      .then((data) => {
        setPkg(data);
        const basePct = Number(data.marginPct) || 12;
        setMarkupPcts({ quad: basePct, triple: basePct, double: basePct, single: basePct });
        setFixedFees({ quad: 50, triple: 50, double: 50, single: 50 });

        if (data.hotelLegs.length === 0) {
          setHotelLegs([
            { id: 'leg-1', city: 'Madinah', hotelName: 'Rawda Al Safoa', nights: 3, pricingMode: 'DIVIDED_ROOM_RATE', currency: 'SAR', baseRoomRate: 350, quoteStatus: 'CONFIRMED', rateType: 'ROOM_TOTAL_PER_TYPE', customRates: { quad: 0, triple: 0, double: 0, single: 0 } },
            { id: 'leg-2', city: 'Makkah', hotelName: 'Al Fajer Maka Hotel', nights: 11, pricingMode: 'DIVIDED_ROOM_RATE', currency: 'SAR', baseRoomRate: 95, quoteStatus: 'CONFIRMED', rateType: 'ROOM_TOTAL_PER_TYPE', customRates: { quad: 0, triple: 0, double: 0, single: 0 } }
          ]);
        } else {
          setHotelLegs(data.hotelLegs.map((h: any) => ({
            id: h.id, city: h.city, hotelName: h.hotelName, nights: h.nights,
            pricingMode: h.pricingMode || 'DIVIDED_ROOM_RATE',
            rateType: h.rateType || 'ROOM_TOTAL_PER_TYPE',
            baseRoomRate: Number(h.roomRate) || 0, currency: h.currency,
            quoteStatus: h.quoteStatus || "CONFIRMED",
            customRates: { quad: Number(h.quadRate||0), triple: Number(h.tripleRate||0), double: Number(h.doubleRate||0), single: Number(h.singleRate||0) }
          })));
          setTotalTripNights(data.hotelLegs.reduce((sum: number, h: any) => sum + h.nights, 0));
        }

        const dbServices = data.services.filter((s: any) => s.category !== 'FLIGHT');
        setServices(dbServices.map((s: any) => ({
          id: s.id, active: s.active ?? true, category: s.category || 'OTHER', description: s.name,
          calcMode: s.calcMode || (s.type === "GROUP_OVERHEAD" ? "GROUP_DIV" : "PER_PAX"),
          currency: s.currency, unitPrice: Number(s.cost) || 0, quantity: s.qty || 1,
          quoteStatus: s.quoteStatus || "CONFIRMED",
          linkedDay: s.linkedDay || "", itineraryStep: s.itineraryStep || ""
        })));

        const dbFlight = data.services.find((s: any) => s.category === 'FLIGHT');
        if (dbFlight) setFlight({ airline: 'Custom Airline', route: dbFlight.itineraryStep || 'IST → JED', cost: Number(dbFlight.cost) || 0, currency: dbFlight.currency });
      })
      .catch(() => { toast.error("Failed to load package"); router.push('/packages'); })
      .finally(() => setIsLoading(false));
  }, [id, router]);

  const handleFirstCityToggle = () => {
    const newCity = firstCity === 'MADINAH' ? 'MAKKAH' : 'MADINAH';
    setFirstCity(newCity);
    setFlight(prev => ({ ...prev, route: newCity === 'MADINAH' ? 'IST → MED / JED → IST' : 'IST → JED / MED → IST' }));
    if (hotelLegs.length >= 2) setHotelLegs([...hotelLegs].reverse());
  };

  const updateHotelNights = (index: number, newNights: number) => {
    const val = Math.max(0, newNights);
    const newLegs = [...hotelLegs];
    newLegs[index].nights = val;
    if (newLegs.length === 2) {
      const otherIndex = index === 0 ? 1 : 0;
      newLegs[otherIndex].nights = Math.max(1, totalTripNights - val);
    }
    setHotelLegs(newLegs);
  };

  const updateTotalNights = (newTotal: number) => {
    setTotalTripNights(newTotal);
    if (hotelLegs.length === 2) {
      const firstNight = hotelLegs[0].nights;
      const newLegs = [...hotelLegs];
      newLegs[1].nights = Math.max(1, newTotal - firstNight);
      setHotelLegs(newLegs);
    }
  };

  const addQuickService = (item: any) => {
    let autoDay = "";
    if (item.label.includes('Inbound')) autoDay = 'Day 1';
    else if (item.label.includes('Transit') || item.label.includes('City Transfer')) autoDay = `Day ${Number(hotelLegs[0]?.nights || 0) + 1}`;
    else if (item.label.includes('Outbound')) autoDay = `Day ${totalTripNights + 1}`;
    else if (item.label.includes('Welcome')) autoDay = 'Day 1';
    else if (item.label.includes('Madinah Ziyarat')) autoDay = 'Day 2';
    else if (item.label.includes('Makkah Ziyarat')) autoDay = `Day ${Number(hotelLegs[0]?.nights || 0) + 2}`;
    else if (item.label.includes('Breakfast')) autoDay = 'Daily';

    setServices([...services, {
      id: Date.now().toString(),
      active: true,
      category: item.cat,
      description: item.desc,
      calcMode: item.cat === 'CATERING' ? 'PER_PAX' : 'GROUP_DIV',
      currency: 'SAR',
      unitPrice: 0,
      quantity: item.cat === 'CATERING' ? totalTripNights : 1,
      quoteStatus: 'ON_REQUEST',
      linkedDay: autoDay,
      itineraryStep: item.step
    }]);
    toast.success(`Added ${item.label}`);
  };

  const calcHotelLegCost = (leg: any, occ: 'quad'|'triple'|'double'|'single') => {
    const divs = { quad: 4, triple: 3, double: 2, single: 1 };
    const k = divs[occ];
    let perPaxNightlyNative = 0;
    if (leg.pricingMode === 'DIVIDED_ROOM_RATE') perPaxNightlyNative = leg.baseRoomRate / k;
    else if (leg.pricingMode === 'PER_CAPACITY_RATE') {
      if (leg.rateType === 'ROOM_TOTAL_PER_TYPE') perPaxNightlyNative = leg.customRates[occ] / k;
      else perPaxNightlyNative = leg.customRates[occ];
    }
    return toUSD(perPaxNightlyNative * leg.nights, leg.currency);
  };

  const calcServiceCost = (srv: any) => {
    if (!srv.active) return 0;
    const amountUSD = toUSD(srv.unitPrice * srv.quantity, srv.currency);
    if (srv.calcMode === 'FREE') return 0;
    if (srv.calcMode === 'PER_PAX') return amountUSD;
    if (srv.calcMode === 'GROUP_DIV') return amountUSD / paxDivisor;
    return 0;
  };

  const flightCostUSD = toUSD(flight.cost, flight.currency);
  const totalServicesUSD = services.reduce((sum, s) => sum + calcServiceCost(s), flightCostUSD);

  const matrix = useMemo(() => {
    const m: any = {};
    ['quad', 'triple', 'double', 'single'].forEach(occ => {
      let hotelTotal = 0;
      hotelLegs.forEach(leg => { hotelTotal += calcHotelLegCost(leg, occ as any); });
      const netCost = hotelTotal + totalServicesUSD;
      
      const currentPct = markupPcts[occ as keyof typeof markupPcts] || 0;
      const currentFixed = fixedFees[occ as keyof typeof fixedFees] || 0;
      
      const profit = (netCost * (currentPct / 100)) + currentFixed;
      
      m[occ] = { hotelTotal, netCost, profit, sell: netCost + profit, appliedPct: currentPct, appliedFixed: currentFixed };
    });
    return m;
  }, [hotelLegs, totalServicesUSD, markupPcts, fixedFees, fxSAR, fxTRY]);

  const itineraryDays = useMemo(() => {
    if (hotelLegs.length === 0) return [];
    
    const sortedLegs = [...hotelLegs].sort((a, b) => {
      const aIsFirst = a.city.toLowerCase().includes(firstCity.toLowerCase());
      const bIsFirst = b.city.toLowerCase().includes(firstCity.toLowerCase());
      return aIsFirst && !bIsFirst ? -1 : (!aIsFirst && bIsFirst ? 1 : 0);
    });

    const firstLeg = sortedLegs[0], secondLeg = sortedLegs[1] || sortedLegs[0];
    const start = new Date(startDate);
    let dayCounter = 1;
    let newDays = [];

    const formatDate = (offset: number) => {
      const d = new Date(start);
      d.setDate(d.getDate() + offset);
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    for (let n = 1; n <= firstLeg.nights; n++) {
      const matched = services.filter(s => s.active && s.linkedDay.toLowerCase() === `day ${dayCounter}`);
      let coachStr = matched.map(m=>m.description).join(', ');
      let actStr = matched.map(m=>m.itineraryStep).join(', ');
      if (n === 1) coachStr = coachStr ? `Inbound Transfer + ${coachStr}` : 'Inbound Transfer';

      newDays.push({
        id: `d-${dayCounter}`,
        date: formatDate(dayCounter - 1),
        city: firstLeg.city,
        flight: n === 1 ? `G1 In` : '',
        hotel: `${firstLeg.hotelName} - N${n}${n===1 ? ' (Check IN)' : ''}`,
        coach: coachStr,
        activity: actStr
      });
      dayCounter++;
    }

    for (let n = 1; n <= secondLeg.nights; n++) {
      const matched = services.filter(s => s.active && s.linkedDay.toLowerCase() === `day ${dayCounter}`);
      let coachStr = matched.map(m=>m.description).join(', ');
      let actStr = matched.map(m=>m.itineraryStep).join(', ');
      if (n === 1) coachStr = coachStr ? `City Transfer + ${coachStr}` : 'City Transfer';

      newDays.push({
        id: `d-${dayCounter}`,
        date: formatDate(dayCounter - 1),
        city: secondLeg.city,
        flight: '',
        hotel: `${secondLeg.hotelName} - N${n}${n===1 ? ' (Check IN)' : ''}`,
        coach: coachStr,
        activity: actStr
      });
      dayCounter++;
    }

    const matchedOut = services.filter(s => s.active && s.linkedDay.toLowerCase() === `day ${dayCounter}`);
    let coachOut = matchedOut.map(m=>m.description).join(', ');
    let actOut = matchedOut.map(m=>m.itineraryStep).join(', ');
    coachOut = coachOut ? `Outbound Transfer + ${coachOut}` : 'Outbound Transfer';

    newDays.push({
      id: `d-${dayCounter}`,
      date: formatDate(dayCounter - 1),
      city: secondLeg.city,
      flight: `G2 Out`,
      hotel: `${secondLeg.hotelName} (Check OUT)`,
      coach: coachOut,
      activity: actOut
    });

    return newDays;
  }, [hotelLegs, services, firstCity, startDate]);

  const dayOptions = [
    { value: '', label: 'Unlinked' },
    { value: 'Pre-Trip', label: 'Pre-Trip' },
    { value: 'Daily', label: 'Daily' },
    { value: 'Full Trip', label: 'Full Trip' },
    ...Array.from({ length: totalTripNights + 1 }, (_, i) => ({
      value: `Day ${i + 1}`,
      label: `Day ${i + 1}`
    }))
  ];

  if (isLoading) return <div className="p-20 text-center flex h-screen items-center justify-center">Loading Builder...</div>;
  if (!pkg) return null;

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      <Sidebar />
      <main className="flex-1 min-w-0 pb-24">
        
        <header className="bg-white border-b border-slate-200 px-8 py-4 sticky top-0 z-20 flex justify-between items-center shadow-sm">
          <div className="flex items-center gap-4">
            <button onClick={() => router.push('/packages')} className="p-2 hover:bg-slate-100 rounded-full transition"><ArrowLeft className="w-5 h-5" /></button>
            <div>
              <h2 className="text-xl font-bold text-[#0B3B2E] flex items-center gap-3">
                {pkg.title}
              </h2>
              <p className="text-xs text-slate-500 font-mono mt-0.5">{pkg.code} • {pkg.tier}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setIsComplianceModalOpen(true)} className="px-4 py-2 text-sm font-bold text-[#0B3B2E] bg-[#C59B43] hover:bg-[#b58b36] rounded-lg flex items-center gap-2 shadow-sm">
              <CheckCircle2 className="w-4 h-4" /> Publish Package
            </button>
          </div>
        </header>

        <div className="max-w-[1400px] mx-auto p-8 space-y-6">
          
          {/* 1. Identity */}
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <h3 className="font-bold text-lg mb-4 text-[#0B3B2E]">1. Package Identity & FX Engine</h3>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4 items-end">
              <div><label className="text-xs font-bold text-slate-600 mb-1 block">Start Date</label><input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full h-[38px] p-2 border border-slate-300 rounded-lg text-sm font-bold bg-white" /></div>
              <div><label className="text-xs font-bold text-slate-600 mb-1 block">Total Nights</label><input type="number" value={totalTripNights} onChange={e => updateTotalNights(Number(e.target.value))} className="w-full h-[38px] p-2 border border-slate-300 rounded-lg text-sm font-bold bg-[#FBF6EA] text-center" /></div>
              <div><label className="text-xs font-bold text-slate-600 mb-1 block">Target Pax</label><input type="number" value={paxDivisor} onChange={e => setPaxDivisor(Number(e.target.value))} className="w-full h-[38px] p-2 border border-slate-300 rounded-lg text-sm font-bold text-center" /></div>
              <div><label className="text-xs font-bold text-slate-600 mb-1 block">USD / SAR</label><input type="number" step="0.01" value={fxSAR} onChange={e => setFxSAR(Number(e.target.value))} className="w-full h-[38px] p-2 border border-slate-300 rounded-lg text-sm font-bold text-center" /></div>
              <div><label className="text-xs font-bold text-slate-600 mb-1 block">USD / TRY</label><input type="number" step="0.1" value={fxTRY} onChange={e => setFxTRY(Number(e.target.value))} className="w-full h-[38px] p-2 border border-slate-300 rounded-lg text-sm font-bold text-center" /></div>
              <div><label className="text-xs font-bold text-slate-600 mb-1 block">First City</label><button onClick={handleFirstCityToggle} className="w-full h-[38px] p-2 border border-slate-300 rounded-lg text-sm font-bold bg-slate-50 flex justify-between items-center">{firstCity} <ArrowLeftRight className="w-4 h-4 text-slate-400" /></button></div>
            </div>
          </section>

          {/* 2. Airline & Flight */}
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <h3 className="font-bold text-lg mb-4 text-[#0B3B2E] flex items-center gap-2">
              <Plane className="w-5 h-5 text-[#C59B43]" /> 2. Airline & Flight Sector
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div>
                <label className="text-[11px] font-bold text-slate-600 mb-1 block">Airline Carrier</label>
                <select value={flight.airline} onChange={(e) => setFlight({...flight, airline: e.target.value})} className="w-full h-[38px] p-2 border border-slate-300 rounded-lg text-sm font-semibold">
                  <option value="Turkish Airlines">Turkish Airlines (TK)</option>
                  <option value="Saudia Airlines">Saudia Airlines (SV)</option>
                  <option value="Flynas">Flynas (XY)</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 mb-1 block">Route (Auto-Synced)</label>
                <input type="text" value={flight.route} onChange={(e) => setFlight({...flight, route: e.target.value})} className="w-full h-[38px] p-2 border border-slate-300 rounded-lg text-sm font-mono text-[#0B3B2E] font-bold text-center" />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 mb-1 block">Ticket Cost / Pax</label>
                <input type="number" value={flight.cost} onChange={(e) => setFlight({...flight, cost: Number(e.target.value)})} className="w-full h-[38px] p-2 border border-slate-300 rounded-lg text-sm font-bold text-center" />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 mb-1 block">Currency</label>
                <select value={flight.currency} onChange={(e) => setFlight({...flight, currency: e.target.value})} className="w-full h-[38px] p-2 border border-slate-300 rounded-lg text-sm font-semibold">
                  <option value="SAR">SAR</option>
                  <option value="USD">USD</option>
                  <option value="TRY">TRY</option>
                </select>
              </div>
            </div>
          </section>

          {/* 3. Hotels */}
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <h3 className="font-bold text-lg mb-4 text-[#0B3B2E]">3. Hotels & Occupancy Matrix</h3>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {hotelLegs.map((leg, i) => (
                <div key={leg.id} className="border border-slate-200 rounded-xl p-4 bg-slate-50/50">
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-[#0B3B2E] text-white rounded">Leg {i+1}</span>
                      <input type="text" value={leg.hotelName} onChange={(e) => { const n = [...hotelLegs]; n[i].hotelName = e.target.value; setHotelLegs(n); }} className="font-bold text-sm bg-transparent border-b border-dashed border-slate-300 w-40 focus:outline-none" />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3 items-end">
                    <div className="col-span-1">
                      <label className="text-[10px] font-bold text-slate-500 block mb-1">City</label>
                      <input type="text" value={leg.city} onChange={(e) => { const n = [...hotelLegs]; n[i].city = e.target.value; setHotelLegs(n); }} className="w-full h-[34px] p-1.5 border border-slate-300 rounded text-xs text-center font-semibold" />
                    </div>
                    <div className="col-span-1">
                      <label className="text-[10px] font-bold text-slate-500 flex justify-between mb-1">Nights</label>
                      <input type="number" value={leg.nights} onChange={(e) => updateHotelNights(i, Number(e.target.value))} className="w-full h-[34px] p-1.5 border border-[#C59B43] focus:border-[#C59B43] rounded text-xs font-bold bg-[#FBF6EA]/30 text-center" />
                    </div>
                    <div className="col-span-2">
                      <label className="text-[10px] font-bold text-slate-500 block mb-1">Pricing Mode</label>
                      <select value={leg.pricingMode} onChange={(e) => { const n = [...hotelLegs]; n[i].pricingMode = e.target.value; setHotelLegs(n); }} className="w-full h-[34px] p-1.5 border border-slate-300 rounded text-xs font-semibold">
                        <option value="DIVIDED_ROOM_RATE">Mode A: Divide Base Rate</option>
                        <option value="PER_CAPACITY_RATE">Mode B: Per-Capacity Rates</option>
                      </select>
                    </div>
                  </div>

                  {leg.pricingMode === 'DIVIDED_ROOM_RATE' ? (
                    <div className="grid grid-cols-2 gap-3 mb-3 items-end">
                      <div><label className="text-[10px] font-bold text-slate-500 block mb-1">Base Room Rate</label><input type="number" value={leg.baseRoomRate} onChange={(e) => { const n = [...hotelLegs]; n[i].baseRoomRate = Number(e.target.value); setHotelLegs(n); }} className="w-full h-[34px] p-1.5 border border-slate-300 rounded text-xs font-bold text-center" /></div>
                      <div><label className="text-[10px] font-bold text-slate-500 block mb-1">Currency</label><select value={leg.currency} onChange={(e) => { const n = [...hotelLegs]; n[i].currency = e.target.value; setHotelLegs(n); }} className="w-full h-[34px] p-1.5 border border-slate-300 rounded text-xs text-center"><option value="SAR">SAR</option><option value="USD">USD</option><option value="TRY">TRY</option></select></div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-2 mb-3 items-end">
                      <div><label className="text-[10px] font-bold text-slate-500 block mb-1">Quad</label><input type="number" value={leg.customRates.quad} onChange={(e) => { const n = [...hotelLegs]; n[i].customRates.quad = Number(e.target.value); setHotelLegs(n); }} className="w-full h-[34px] p-1.5 border border-slate-300 rounded text-xs text-center" /></div>
                      <div><label className="text-[10px] font-bold text-slate-500 block mb-1">Triple</label><input type="number" value={leg.customRates.triple} onChange={(e) => { const n = [...hotelLegs]; n[i].customRates.triple = Number(e.target.value); setHotelLegs(n); }} className="w-full h-[34px] p-1.5 border border-slate-300 rounded text-xs text-center" /></div>
                      <div><label className="text-[10px] font-bold text-slate-500 block mb-1">Double</label><input type="number" value={leg.customRates.double} onChange={(e) => { const n = [...hotelLegs]; n[i].customRates.double = Number(e.target.value); setHotelLegs(n); }} className="w-full h-[34px] p-1.5 border border-slate-300 rounded text-xs text-center" /></div>
                      <div><label className="text-[10px] font-bold text-slate-500 block mb-1">Single</label><input type="number" value={leg.customRates.single} onChange={(e) => { const n = [...hotelLegs]; n[i].customRates.single = Number(e.target.value); setHotelLegs(n); }} className="w-full h-[34px] p-1.5 border border-slate-300 rounded text-xs text-center" /></div>
                    </div>
                  )}

                  <div className="grid grid-cols-4 divide-x divide-slate-200 bg-white border border-slate-200 rounded-lg">
                    {['quad', 'triple', 'double', 'single'].map((occ, idx) => (
                      <div key={occ} className="p-2 text-center">
                        <div className="text-[10px] font-bold text-slate-500 uppercase">{occ} (÷{[4,3,2,1][idx]})</div>
                        <div className="text-xs font-bold text-emerald-700 mt-1">{fmtUSD(calcHotelLegCost(leg, occ as any))}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Services */}
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
              <h3 className="font-bold text-lg text-[#0B3B2E] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#C59B43]" /> 4. Services & Ground / Ziyarat
              </h3>
              <div className="flex gap-2">
                <button onClick={() => setServices([...services, { id: Date.now().toString(), active: true, category: 'OTHER', description: 'New Custom Service', calcMode: 'PER_PAX', currency: 'USD', unitPrice: 0, quantity: 1, quoteStatus: 'ON_REQUEST', linkedDay: '', itineraryStep: '' }])} className="px-3 py-1.5 bg-slate-800 text-white text-xs font-bold rounded-lg flex items-center gap-1 hover:bg-slate-900">
                  <Plus className="w-3.5 h-3.5" /> Add Custom
                </button>
              </div>
            </div>

            <div className="mb-4 p-3 bg-slate-50 border border-slate-200 rounded-lg flex flex-wrap gap-2 items-center">
              <span className="text-xs font-bold text-slate-500 mr-2">Quick Add:</span>
              {QUICK_SERVICES.map((item, idx) => (
                <button key={idx} onClick={() => addQuickService(item)} className="px-2.5 py-1 bg-white border border-slate-300 hover:border-[#C59B43] hover:bg-[#FBF6EA] text-slate-700 text-[11px] font-semibold rounded shadow-sm transition-colors flex items-center gap-1">
                  <Plus className="w-3 h-3 text-[#C59B43]" /> {item.label}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                  <tr><th className="p-2 text-center">Active</th><th className="p-2">Description</th><th className="p-2">Calc Mode</th><th className="p-2 text-center">RFQ</th><th className="p-2 text-right">Cost</th><th className="p-2">Itinerary Link</th><th className="p-2 text-right">Total / Pax</th><th className="p-2"></th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {services.map((s, i) => (
                    <tr key={s.id} className={`${!s.active ? 'opacity-50 bg-slate-50' : 'hover:bg-[#FBF6EA]/30'}`}>
                      <td className="p-2 text-center"><input type="checkbox" checked={s.active} onChange={(e) => { const n = [...services]; n[i].active = e.target.checked; setServices(n); }} className="w-4 h-4 accent-[#0B3B2E]" /></td>
                      <td className="p-2"><input type="text" value={s.description} onChange={(e) => { const n = [...services]; n[i].description = e.target.value; setServices(n); }} className="w-full font-medium bg-transparent border-b border-transparent focus:border-[#0B3B2E] focus:outline-none" /></td>
                      <td className="p-2"><select value={s.calcMode} onChange={(e) => { const n = [...services]; n[i].calcMode = e.target.value; setServices(n); }} className="px-2 py-1 text-[11px] font-bold rounded border bg-slate-50"><option value="PER_PAX">PER PAX</option><option value="GROUP_DIV">GROUP ÷ {paxDivisor}</option><option value="FREE">FREE</option></select></td>
                      <td className="p-2 text-center"><select value={s.quoteStatus} onChange={(e) => { const n = [...services]; n[i].quoteStatus = e.target.value; setServices(n); }} className={`px-2 py-1 text-[10px] font-bold rounded border ${s.quoteStatus === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-amber-100 text-amber-800 border-amber-300'}`}><option value="CONFIRMED">CONFIRMED</option><option value="ON_REQUEST">ON REQUEST</option></select></td>
                      <td className="p-2 text-right"><div className="flex items-center justify-end gap-1"><select value={s.currency} onChange={(e) => { const n = [...services]; n[i].currency = e.target.value; setServices(n); }} className="p-1 border border-slate-200 rounded text-xs text-center"><option value="USD">$</option><option value="SAR">SR</option><option value="TRY">₺</option></select><input type="number" value={s.unitPrice} onChange={(e) => { const n = [...services]; n[i].unitPrice = Number(e.target.value); setServices(n); }} className="w-20 p-1 text-right border border-slate-200 rounded text-xs font-bold text-center" /></div></td>
                      <td className="p-2">
                        <div className="flex gap-1">
                          <select 
                            value={s.linkedDay} 
                            onChange={(e) => { const n = [...services]; n[i].linkedDay = e.target.value; setServices(n); }} 
                            className="w-24 p-1 border border-slate-200 rounded text-xs text-[#0B3B2E] font-semibold"
                          >
                            {dayOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                          </select>
                          <input type="text" value={s.itineraryStep} onChange={(e) => { const n = [...services]; n[i].itineraryStep = e.target.value; setServices(n); }} className="w-40 p-1 border border-slate-200 rounded text-xs" placeholder="Activity..." />
                        </div>
                      </td>
                      <td className="p-2 text-right font-bold text-slate-800">{fmtUSD(calcServiceCost(s))}</td>
                      <td className="p-2 text-center"><button onClick={() => setServices(services.filter(x => x.id !== s.id))} className="text-slate-400 hover:text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 5. Markup */}
          <section className="bg-white rounded-xl border-2 border-[#0B3B2E] shadow-md p-6">
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center mb-6 gap-4">
              <div>
                <h3 className="font-bold text-lg text-[#0B3B2E]">5. Total Package Markup & Occupancy</h3>
              </div>
              
              <div className="flex flex-wrap items-center gap-4 bg-[#FBF6EA] px-4 py-2.5 rounded-xl border border-[#C59B43]/50 shadow-inner">
                {['quad', 'triple', 'double', 'single'].map((occ) => (
                  <div key={occ} className="flex items-center gap-2 border-r border-slate-300 last:border-0 pr-3 last:pr-0">
                    <span className="text-[11px] font-bold text-[#0B3B2E] uppercase">{occ}</span>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-slate-500 font-bold">%</span>
                      <input type="number" value={markupPcts[occ as keyof typeof markupPcts]} onChange={e => setMarkupPcts({...markupPcts, [occ]: Number(e.target.value)})} className="w-12 p-1 border border-slate-300 rounded text-xs font-bold text-center" />
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-slate-500 font-bold">$</span>
                      <input type="number" value={fixedFees[occ as keyof typeof fixedFees]} onChange={e => setFixedFees({...fixedFees, [occ]: Number(e.target.value)})} className="w-12 p-1 border border-slate-300 rounded text-xs font-bold text-center" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {['quad', 'triple', 'double', 'single'].map((occ) => {
                const data = matrix[occ]; 
                const isDouble = occ === 'double';
                return (
                  <div key={occ} className={`border ${isDouble ? 'border-[#0B3B2E]' : 'border-slate-200'} rounded-xl p-4 flex flex-col justify-between`}>
                    <div>
                      <h4 className="font-bold text-slate-900 uppercase">{occ} Room</h4>
                      <div className="mt-3 space-y-1 text-xs text-slate-600">
                        <div className="flex justify-between"><span>Net Cost:</span> <span className="font-bold text-slate-900">{fmtUSD(data.netCost)}</span></div>
                        <div className="flex justify-between text-[#0B3B2E]">
                          <span>Profit ({data.appliedPct}% + ${data.appliedFixed}):</span> 
                          <span className="font-bold">+{fmtUSD(data.profit)}</span>
                        </div>
                      </div>
                    </div>
                    <div className={`mt-4 p-3 rounded-lg ${isDouble ? 'bg-[#0B3B2E] text-white' : 'bg-slate-900 text-white'}`}>
                      <div className="text-[10px] uppercase opacity-80">Selling Price</div>
                      <div className="text-xl font-bold">{fmtUSD(data.sell)}</div>
                      <div className="text-xs opacity-80">{fmtTRY(data.sell)}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 6. Itinerary */}
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-[#0B3B2E] flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-[#C59B43]" /> 6. Day-by-Day Operations & Ziyarat
              </h3>
              <span className="px-3 py-1 text-[11px] font-bold bg-slate-100 text-slate-600 rounded-full">
                Auto-Generated
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="bg-[#F8FAFC] border-y border-slate-200 text-xs text-slate-500">
                  <tr>
                    <th className="py-2 px-3 w-24 text-center">Date</th>
                    <th className="py-2 px-3 w-32">Flights</th>
                    <th className="py-2 px-3 w-64">Accommodations</th>
                    <th className="py-2 px-3 w-48">Coach & Transitions</th>
                    <th className="py-2 px-3">Activities & Ziyarat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {itineraryDays.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50">
                      <td className="py-2 px-3 text-center">
                        <span className="inline-block px-2 py-1 bg-slate-100 text-[10px] font-bold text-slate-700 rounded-md">{d.date}</span>
                      </td>
                      <td className="py-2 px-3 text-[11px] font-semibold text-slate-800">{d.flight}</td>
                      <td className="py-2 px-3 text-[11px] text-slate-600">{d.hotel}</td>
                      <td className="py-2 px-3 text-[11px] text-slate-600">{d.coach}</td>
                      <td className="py-2 px-3 text-[11px] font-bold text-[#0B3B2E]">{d.activity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>


      {/* Compliance Gates Modal */}
      {isComplianceModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-[#0B3B2E] px-6 py-4 flex justify-between items-center">
              <h3 className="text-white font-bold text-lg flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#C59B43]" /> T�rkiye Regulatory & Compliance
              </h3>
              <button onClick={() => setIsComplianceModalOpen(false)} className="text-white/70 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-600 mb-2">Before transitioning to <strong>PUBLISHED</strong>, verify the 4 mandatory regulatory gates under Regulation No. 29236.</p>
              
              {[
                { key: 'dib', label: 'DIB Hajj/Umrah Organization Authorization' },
                { key: 'insurance', label: 'Compulsory Package Tour Travel Insurance' },
                { key: 'contract', label: 'Approved Package-Tour Contract Template (tr-TR / en-US)' },
                { key: 'saudiGround', label: 'Saudi Ground & Hotel Allotment Confirmation Plan' }
              ].map(gate => (
                <label key={gate.key} className="flex items-start gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer transition">
                  <input 
                    type="checkbox" 
                    checked={complianceGates[gate.key as keyof typeof complianceGates]}
                    onChange={(e) => setComplianceGates({...complianceGates, [gate.key]: e.target.checked})}
                    className="mt-0.5 w-4 h-4 accent-[#0B3B2E]" 
                  />
                  <span className="text-sm font-semibold text-slate-800">{gate.label}</span>
                </label>
              ))}
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
              <button onClick={() => setIsComplianceModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-200 rounded-lg">Cancel</button>
              <button 
                onClick={() => {
                  if (!complianceGates.dib || !complianceGates.insurance || !complianceGates.contract || !complianceGates.saudiGround) {
                    toast.error("All compliance gates must be verified before publishing.");
                    return;
                  }
                  toast.success("Package Validated & Published successfully!");
                  setIsComplianceModalOpen(false);
                  router.push('/vault');
                }} 
                className="px-6 py-2 text-sm font-bold text-white bg-[#0B3B2E] hover:bg-[#125241] rounded-lg shadow-sm"
              >
                Validate & Publish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}