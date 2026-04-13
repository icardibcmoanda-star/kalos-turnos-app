"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Calendar as CalendarIcon, Clock, User, ChevronRight, Stethoscope, CheckCircle2, MessageSquare } from "lucide-react";
import { format, addDays, startOfDay, isSameDay } from "date-fns";
import { es } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const [profesionales, setProfesionales] = useState<any[]>([]);
  const [selectedPro, setSelectedPro] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(startOfDay(new Date()));
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Generar próximos 7 días
  const days = Array.from({ length: 7 }, (_, i) => addDays(startOfDay(new Date()), i));

  useEffect(() => {
    async function loadData() {
      const { data } = await supabase.from("kalos_profesionales").select("*");
      setProfesionales(data || []);
      if (data?.length) setSelectedPro(data[0]);
      setLoading(false);
    }
    loadData();
  }, []);

  useEffect(() => {
    if (selectedPro) {
      // Simulación de horarios disponibles (En producción esto consultaría kalos_turnos)
      setAvailableTimes(["09:00", "10:00", "11:30", "15:00", "16:00", "17:30"]);
    }
  }, [selectedPro, selectedDate]);

  const handleConfirm = () => {
    if (!selectedPro || !selectedTime) return;
    
    const dateStr = format(selectedDate, "yyyy-MM-dd");
    const message = `Hola! Vengo de la web. RESERVA_KALOS|${selectedPro.nombre}|${dateStr}|${selectedTime}`;
    const whatsappUrl = `https://wa.me/5491132162388?text=${encodeURIComponent(message)}`;
    
    window.open(whatsappUrl, "_blank");
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-cyan-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pb-20 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-6 sticky top-0 z-50">
        <div className="max-w-xl mx-auto flex items-center gap-3">
            <div className="w-10 h-10 bg-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-200">
                <Stethoscope className="text-white" size={24} />
            </div>
            <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-800">KALOS</h1>
                <p className="text-[10px] font-bold text-cyan-600 uppercase tracking-widest">Kinesiología & Salud</p>
            </div>
        </div>
      </header>

      <div className="max-w-xl mx-auto px-6 py-8 space-y-10">
        
        {/* Step 1: Profesional */}
        <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 bg-cyan-100 text-cyan-700 rounded-full flex items-center justify-center text-xs font-bold">1</span>
                <h3 className="font-bold text-slate-700 uppercase text-xs tracking-wider">Elegí tu Profesional</h3>
            </div>
            <div className="grid grid-cols-1 gap-3">
                {profesionales.map((pro) => (
                    <button 
                        key={pro.id}
                        onClick={() => setSelectedPro(pro)}
                        className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left ${selectedPro?.id === pro.id ? "bg-cyan-50 border-cyan-600 shadow-md" : "bg-white border-slate-100 hover:border-slate-300"}`}
                    >
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${selectedPro?.id === pro.id ? "bg-cyan-600 text-white" : "bg-slate-100 text-slate-400"}`}>
                            <User size={24} />
                        </div>
                        <div>
                            <p className="font-bold text-sm text-slate-800">{pro.nombre}</p>
                            <p className="text-xs text-slate-500">{pro.especialidad || "Kinesiólogo General"}</p>
                        </div>
                        {selectedPro?.id === pro.id && <CheckCircle2 className="ml-auto text-cyan-600" size={20} />}
                    </button>
                ))}
            </div>
        </section>

        {/* Step 2: Fecha */}
        <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 bg-cyan-100 text-cyan-700 rounded-full flex items-center justify-center text-xs font-bold">2</span>
                <h3 className="font-bold text-slate-700 uppercase text-xs tracking-wider">Seleccioná el día</h3>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
                {days.map((day) => (
                    <button
                        key={day.toISOString()}
                        onClick={() => setSelectedDate(day)}
                        className={`flex flex-col items-center min-w-[70px] p-4 rounded-2xl border-2 transition-all ${isSameDay(selectedDate, day) ? "bg-cyan-600 border-cyan-600 text-white shadow-lg shadow-cyan-200" : "bg-white border-slate-100 text-slate-500"}`}
                    >
                        <span className="text-[10px] font-bold uppercase mb-1">{format(day, "eee", { locale: es })}</span>
                        <span className="text-lg font-black">{format(day, "d")}</span>
                    </button>
                ))}
            </div>
        </section>

        {/* Step 3: Horarios */}
        <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 bg-cyan-100 text-cyan-700 rounded-full flex items-center justify-center text-xs font-bold">3</span>
                <h3 className="font-bold text-slate-700 uppercase text-xs tracking-wider">Horarios disponibles</h3>
            </div>
            <div className="grid grid-cols-3 gap-3">
                {availableTimes.map((time) => (
                    <button
                        key={time}
                        onClick={() => setSelectedTime(time)}
                        className={`py-3 rounded-xl border-2 font-bold text-sm transition-all ${selectedTime === time ? "bg-slate-900 border-slate-900 text-white shadow-xl" : "bg-white border-slate-100 text-slate-600 hover:border-slate-300"}`}
                    >
                        {time}
                    </button>
                ))}
            </div>
        </section>

      </div>

      {/* Footer CTA */}
      <AnimatePresence>
        {selectedTime && (
            <motion.footer 
                initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }}
                className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t border-slate-200 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] z-50"
            >
                <div className="max-w-xl mx-auto">
                    <button 
                        onClick={handleConfirm}
                        className="w-full bg-cyan-600 text-white py-5 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-cyan-700 transition-all shadow-xl shadow-cyan-100"
                    >
                        <MessageSquare size={20} />
                        CONFIRMAR POR WHATSAPP
                    </button>
                    <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-4 italic">
                        Confirmación inmediata vía Bot de IA
                    </p>
                </div>
            </motion.footer>
        )}
      </AnimatePresence>
    </main>
  );
}
