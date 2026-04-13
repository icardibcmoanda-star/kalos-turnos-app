"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Calendar, User, Clock, CheckCircle, XCircle } from "lucide-react";

export default function ProfesionalDashboard() {
  const { id } = useParams();
  const [turnos, setTurnos] = useState<any[]>([]);
  const [profesional, setProfesional] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      if (!id) return;

      const { data: pro } = await supabase.from("kalos_profesionales").select("*").eq("id", id).single();
      setProfesional(pro);

      const { data: turns } = await supabase
        .from("kalos_turnos")
        .select("*")
        .eq("profesional_id", id)
        .order("fecha_hora", { ascending: true });
      
      setTurnos(turns || []);
      setLoading(false);
    }
    loadData();
  }, [id]);

  if (loading) return <div className="p-10 text-center">Cargando agenda...</div>;

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <header className="bg-slate-900 text-white p-8">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
            <div>
                <h1 className="text-3xl font-black uppercase italic tracking-tighter">Agenda Kalos</h1>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Profesional: {profesional?.nombre}</p>
            </div>
            <div className="bg-cyan-600 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest">Panel Médico</div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-6 lg:p-10">
        <div className="flex items-center gap-3 mb-8">
            <Calendar className="text-cyan-600" />
            <h2 className="text-xl font-bold text-slate-800">Turnos Programados</h2>
        </div>

        {turnos.length === 0 ? (
            <div className="bg-white p-20 rounded-[2.5rem] border border-slate-200 text-center text-slate-400 italic">
                No hay turnos registrados para hoy.
            </div>
        ) : (
            <div className="space-y-4">
                {turnos.map((turno) => (
                    <div key={turno.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between group hover:border-cyan-200 transition-all">
                        <div className="flex items-center gap-6">
                            <div className="w-14 h-14 bg-slate-50 rounded-2xl flex flex-col items-center justify-center border border-slate-100 text-slate-400 font-bold group-hover:bg-cyan-50 group-hover:text-cyan-600 transition-colors">
                                <span className="text-[10px] uppercase">{format(new Date(turno.fecha_hora), "MMM", { locale: es })}</span>
                                <span className="text-lg leading-none">{format(new Date(turno.fecha_hora), "dd")}</span>
                            </div>
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <Clock size={14} className="text-slate-400" />
                                    <span className="text-sm font-black text-slate-800">{format(new Date(turno.fecha_hora), "HH:mm")} hs</span>
                                </div>
                                <h4 className="font-bold text-slate-700 flex items-center gap-2">
                                    <User size={14} /> {turno.paciente_nombre}
                                </h4>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${turno.estado === 'confirmado' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                {turno.estado}
                            </span>
                            <button className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 transition-colors"><CheckCircle size={20} /></button>
                            <button className="p-2 hover:bg-red-50 rounded-xl text-slate-400 hover:text-red-500 transition-colors"><XCircle size={20} /></button>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
}
