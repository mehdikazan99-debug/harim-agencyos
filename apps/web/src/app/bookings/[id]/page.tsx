"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { 
  ArrowLeft, Users, BedDouble, Download, 
  RotateCcw, UserPlus, GripVertical, Plus, ChevronDown, ChevronRight 
} from "lucide-react";
import { toast } from "sonner";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

// Mock data for testing
const initialPilgrims = [
  { id: '1', name: 'AHMED YILMAZ', passport: 'U12345678', gender: 'Male', mahram: '', roomType: 'DOUBLE', roomAssigned: null },
  { id: '2', name: 'AYSE KAYA', passport: 'U11223344', gender: 'Female', mahram: 'Spouse of Ahmed Yilmaz', roomType: 'DOUBLE', roomAssigned: null },
  { id: '3', name: 'MEHMET DEMIR', passport: 'U87654321', gender: 'Male', mahram: '', roomType: 'QUAD', roomAssigned: null },
  { id: '4', name: 'ALI CAN', passport: 'U98765432', gender: 'Male', mahram: '', roomType: 'QUAD', roomAssigned: null },
  { id: '5', name: 'HASAN YILDIZ', passport: 'U45678901', gender: 'Male', mahram: '', roomType: 'QUAD', roomAssigned: null },
  { id: '6', name: 'HUSEYIN OZ', passport: 'U65432109', gender: 'Male', mahram: '', roomType: 'QUAD', roomAssigned: null },
  { id: '7', name: 'FATMA KAYA', passport: 'U34567890', gender: 'Female', mahram: 'Group of 3', roomType: 'TRIPLE', roomAssigned: null },
  { id: '8', name: 'ZEYNEP DEMIR', passport: 'U23456789', gender: 'Female', mahram: 'Group of 3', roomType: 'TRIPLE', roomAssigned: null },
  { id: '9', name: 'MERYEM CAN', passport: 'U12345670', gender: 'Female', mahram: 'Group of 3', roomType: 'TRIPLE', roomAssigned: null },
  { id: '10', name: 'OMAR FARUK', passport: 'U09876543', gender: 'Male', mahram: '', roomType: 'SINGLE', roomAssigned: null },
];

export default function RoomingListPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  
  const [pilgrims, setPilgrims] = useState(initialPilgrims);
  const [rooms, setRooms] = useState<any[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  const [collapsedRooms, setCollapsedRooms] = useState<string[]>([]);
  const [newRoomType, setNewRoomType] = useState('DOUBLE');

  useEffect(() => { setIsMounted(true); }, []);

  // Auto-Generate Rooms Logic
  const handleAutoAssign = () => {
    const roomCapacity: any = { QUAD: 4, TRIPLE: 3, DOUBLE: 2, SINGLE: 1 };
    const newRooms: any[] = [];
    const updatedPilgrims = [...pilgrims];
    
    // Group by room type
    const groups = { QUAD: [] as any[], TRIPLE: [] as any[], DOUBLE: [] as any[], SINGLE: [] as any[] };
    updatedPilgrims.forEach(p => { if (!p.roomAssigned) groups[p.roomType as keyof typeof groups].push(p); });

    let roomCounter = 101;

    Object.keys(groups).forEach(type => {
      const paxArray = groups[type as keyof typeof groups];
      const capacity = roomCapacity[type];
      
      for (let i = 0; i < paxArray.length; i += capacity) {
        const chunk = paxArray.slice(i, i + capacity);
        const roomId = `${type.charAt(0)}${roomCounter}`;
        
        newRooms.push({
          id: roomId,
          type: type,
          capacity: capacity,
        });

        chunk.forEach(p => {
          const idx = updatedPilgrims.findIndex(x => x.id === p.id);
          updatedPilgrims[idx].roomAssigned = roomId;
        });

        roomCounter++;
      }
    });

    setRooms(newRooms);
    setPilgrims(updatedPilgrims);
    toast.success("Rooms auto-generated based on categories!");
  };

  const toggleCollapse = (roomId: string) => {
    setCollapsedRooms(prev => 
      prev.includes(roomId) ? prev.filter(id => id !== roomId) : [...prev, roomId]
    );
  };

  const handleAddRoom = () => {
    const capacityMap: any = { QUAD: 4, TRIPLE: 3, DOUBLE: 2, SINGLE: 1 };
    const type = newRoomType;
    const prefix = type.charAt(0);
    
    // Find max number for this prefix
    let maxNum = 100;
    rooms.forEach(r => {
      if (r.id.startsWith(prefix)) {
        const num = parseInt(r.id.substring(1));
        if (num > maxNum) maxNum = num;
      }
    });
    
    const newId = `${prefix}${maxNum + 1}`;
    setRooms([...rooms, { id: newId, type: type, capacity: capacityMap[type] }]);
    toast.success(`Added new ${type} room ${newId}`);
  };

  const handleReset = () => {
    setPilgrims(initialPilgrims.map(p => ({ ...p, roomAssigned: null })));
    setRooms([]);
    toast.info("Room assignments cleared.");
  };

  // --- DRAG AND DROP LOGIC ---
  const onDragEnd = (result: any) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const pilgrimId = draggableId;
    const destRoomId = destination.droppableId;

    // Check if moving to a room that is already full
    if (destRoomId !== 'unassigned') {
      const destRoom = rooms.find(r => r.id === destRoomId);
      const occupants = pilgrims.filter(p => p.roomAssigned === destRoomId);
      if (occupants.length >= destRoom.capacity) {
        toast.error(`Room ${destRoomId} is already full!`);
        return;
      }
    }

    // Update pilgrim's room assignment
    setPilgrims(prev => prev.map(p => 
      p.id === pilgrimId 
        ? { ...p, roomAssigned: destRoomId === 'unassigned' ? null : destRoomId } 
        : p
    ));
    toast.success(destRoomId === 'unassigned' ? "Pilgrim unassigned" : `Pilgrim moved to Room ${destRoomId}`);
  };

  const exportRoomingList = () => {
    let csv = "Room #,Room Type,Capacity,Pilgrim Name,Passport,Gender,Mahram Note\n";
    rooms.forEach(room => {
      const occupants = pilgrims.filter(p => p.roomAssigned === room.id);
      occupants.forEach(p => {
        csv += `${room.id},${room.type},${room.capacity},${p.name},${p.passport},${p.gender},"${p.mahram}"\n`;
      });
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `Rooming_List_${id}.csv`; a.click(); URL.revokeObjectURL(url);
    toast.success("Rooming list exported!");
  };

  const totalSold = pilgrims.length;
  
  // Calculate KPIs based on actual generated/added rooms
  const requiredQuads = rooms.filter(r => r.type === 'QUAD').length;
  const requiredTriples = rooms.filter(r => r.type === 'TRIPLE').length;
  const requiredDoubles = rooms.filter(r => r.type === 'DOUBLE').length;
  const requiredSingles = rooms.filter(r => r.type === 'SINGLE').length;
  const totalRoomsNeeded = rooms.length;

  if (!isMounted) return null;

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      <Sidebar />
      <main className="flex-1 min-w-0 pb-24">
        
        <header className="bg-white border-b border-slate-200 px-8 py-4 sticky top-0 z-20 flex justify-between items-center shadow-sm">
          <div className="flex items-center gap-4">
            <button onClick={() => router.push('/bookings')} className="p-2 hover:bg-slate-100 rounded-full transition"><ArrowLeft className="w-5 h-5" /></button>
            <div>
              <h2 className="text-xl font-bold text-[#0B3B2E]">Bookings & Rooming Board</h2>
              <p className="text-xs text-slate-500 font-mono mt-0.5">{id} � {totalSold} Pilgrims</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={handleReset} className="px-3 py-2 text-sm font-semibold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 flex items-center gap-2"><RotateCcw className="w-4 h-4" /> Reset</button>
            <button onClick={handleAutoAssign} className="px-4 py-2 text-sm font-bold text-white bg-[#0B3B2E] hover:bg-[#125241] rounded-lg shadow-sm flex items-center gap-2"><BedDouble className="w-4 h-4" /> Auto-Assign</button>
            
            {/* Add Room Controls */}
            <div className="flex items-center gap-1 bg-white border border-slate-300 rounded-lg p-1">
              <select 
                value={newRoomType} 
                onChange={e => setNewRoomType(e.target.value)} 
                className="text-sm font-semibold text-slate-700 bg-transparent outline-none cursor-pointer pl-1"
              >
                <option value="QUAD">Quad /4</option>
                <option value="TRIPLE">Triple /3</option>
                <option value="DOUBLE">Double /2</option>
                <option value="SINGLE">Single /1</option>
              </select>
              <button onClick={handleAddRoom} className="px-3 py-1 text-sm font-bold text-[#0B3B2E] bg-[#FBF6EA] hover:bg-[#C59B43]/20 border border-[#C59B43]/50 rounded flex items-center gap-1 transition-colors">
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>

            <button onClick={exportRoomingList} disabled={rooms.length === 0} className="px-4 py-2 text-sm font-bold text-[#0B3B2E] bg-[#C59B43] hover:bg-[#b58b36] disabled:opacity-50 rounded-lg flex items-center gap-2 shadow-sm"><Download className="w-4 h-4" /> Export</button>
          </div>
        </header>

        <div className="max-w-[1600px] mx-auto p-8 space-y-6">
          
          {/* Rooming Summary KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm col-span-1 bg-gradient-to-br from-[#0B3B2E] to-[#125241] text-white">
              <p className="text-xs font-bold text-emerald-200 uppercase">Total Rooms</p>
              <h3 className="text-4xl font-extrabold mt-2">{totalRoomsNeeded}</h3>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-center"><p className="text-xs font-bold text-slate-500 uppercase text-center">Quad (/4)</p><h3 className="text-2xl font-bold text-slate-900 text-center">{requiredQuads} <span className="text-xs text-slate-400">Rooms</span></h3></div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-center"><p className="text-xs font-bold text-slate-500 uppercase text-center">Triple (/3)</p><h3 className="text-2xl font-bold text-slate-900 text-center">{requiredTriples} <span className="text-xs text-slate-400">Rooms</span></h3></div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-center"><p className="text-xs font-bold text-slate-500 uppercase text-center">Double (/2)</p><h3 className="text-2xl font-bold text-slate-900 text-center">{requiredDoubles} <span className="text-xs text-slate-400">Rooms</span></h3></div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-center"><p className="text-xs font-bold text-slate-500 uppercase text-center">Single (/1)</p><h3 className="text-2xl font-bold text-slate-900 text-center">{requiredSingles} <span className="text-xs text-slate-400">Rooms</span></h3></div>
          </div>

          {rooms.length === 0 ? (
            <div className="text-center py-24 border-2 border-dashed border-slate-200 rounded-2xl bg-white">
              <BedDouble className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-900">No Rooms Generated Yet</h3>
              <p className="text-sm text-slate-500 mt-1 mb-6">Click "Auto-Assign" to group pilgrims by their booked category.</p>
              <button onClick={handleAutoAssign} className="px-6 py-2 bg-[#0B3B2E] hover:bg-[#125241] text-white text-sm font-bold rounded-lg shadow-sm">Auto-Assign Rooms</button>
            </div>
          ) : (
            <DragDropContext onDragEnd={onDragEnd}>
              <div className="flex gap-6 overflow-x-auto pb-4 items-start">
                
                {/* 1. Unassigned Column */}
                <div className="w-80 shrink-0 bg-slate-100 rounded-xl border border-slate-200 flex flex-col h-[600px]">
                  <div className="p-4 border-b border-slate-200 bg-slate-200/50 rounded-t-xl flex justify-between items-center">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2"><UserPlus className="w-4 h-4" /> Unassigned</h3>
                    <span className="text-xs font-bold bg-white px-2 py-0.5 rounded shadow-sm">{pilgrims.filter(p => !p.roomAssigned).length}</span>
                  </div>
                  <Droppable droppableId="unassigned">
                    {(provided) => (
                      <div {...provided.droppableProps} ref={provided.innerRef} className="p-3 flex-1 overflow-y-auto space-y-2">
                        {pilgrims.filter(p => !p.roomAssigned).map((p, index) => (
                          <Draggable key={p.id} draggableId={p.id} index={index}>
                            {(provided) => (
                              <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm flex justify-between items-center cursor-grab active:cursor-grabbing hover:border-[#C59B43] transition">
                                <div>
                                  <div className="font-bold text-sm text-slate-900">{p.name}</div>
                                  <div className="text-[10px] text-slate-500">{p.gender} � Req: {p.roomType}</div>
                                </div>
                                <GripVertical className="w-4 h-4 text-slate-300" />
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>

                {/* 2. Rooms Grouped by Category Columns */}
                {['QUAD', 'TRIPLE', 'DOUBLE', 'SINGLE'].map(type => {
                  const typeRooms = rooms.filter(r => r.type === type);
                  if (typeRooms.length === 0) return null;

                  return (
                    <div key={type} className="w-72 shrink-0 flex flex-col gap-4">
                      {typeRooms.map(room => {
                        const occupants = pilgrims.filter(p => p.roomAssigned === room.id);
                        const isFull = occupants.length >= room.capacity;
                        return (
                          <div key={room.id} className={`bg-white rounded-xl border border-slate-200 flex flex-col shadow-sm transition-all duration-200 ${collapsedRooms.includes(room.id) ? 'h-auto' : 'h-auto'}`}>
                            <div 
                              className={`p-3 border-b flex justify-between items-center rounded-t-xl cursor-pointer select-none ${room.type === 'QUAD' ? 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100' : room.type === 'TRIPLE' ? 'bg-blue-50 border-blue-200 hover:bg-blue-100' : room.type === 'DOUBLE' ? 'bg-amber-50 border-amber-200 hover:bg-amber-100' : 'bg-purple-50 border-purple-200 hover:bg-purple-100'}`}
                              onClick={() => toggleCollapse(room.id)}
                            >
                              <div className="flex items-center gap-2">
                                {collapsedRooms.includes(room.id) ? <ChevronRight className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                                <BedDouble className={`w-4 h-4 ${room.type === 'QUAD' ? 'text-emerald-600' : room.type === 'TRIPLE' ? 'text-blue-600' : room.type === 'DOUBLE' ? 'text-amber-600' : 'text-purple-600'}`} />
                                <span className="font-bold text-slate-900">Room {room.id}</span>
                              </div>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/80 text-slate-700 shadow-sm">{room.type} ({occupants.length}/{room.capacity})</span>
                            </div>
                            
                            {!collapsedRooms.includes(room.id) && (
                            <Droppable droppableId={room.id}>
                              {(provided) => (
                                <div {...provided.droppableProps} ref={provided.innerRef} className={`p-3 space-y-2 ${isFull ? 'bg-rose-50/30' : ''} min-h-[100px]`}>
                                  {occupants.map((p, index) => (
                                    <Draggable key={p.id} draggableId={p.id} index={index}>
                                      {(provided) => (
                                        <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm flex justify-between items-center cursor-grab active:cursor-grabbing hover:border-[#C59B43] transition">
                                          <div>
                                            <div className="font-bold text-sm text-slate-900">{p.name}</div>
                                            <div className="text-[10px] text-slate-500">{p.gender} {p.mahram && `� ${p.mahram}`}</div>
                                          </div>
                                          <GripVertical className="w-4 h-4 text-slate-300" />
                                        </div>
                                      )}
                                    </Draggable>
                                  ))}
                                  {provided.placeholder}
                                  {!isFull && (
                                    <div className="text-center py-3 border-2 border-dashed border-slate-200 rounded-lg text-slate-400 text-xs font-semibold">Empty Bed</div>
                                  )}
                                </div>
                              )}
                            </Droppable>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </DragDropContext>
          )}
        </div>
      </main>
    </div>
  );
}
