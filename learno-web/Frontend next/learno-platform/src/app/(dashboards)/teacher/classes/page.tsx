"use client";

import React from "react";
import { Users, Clock, BarChart2, ChevronRight, Plus, Search, Calendar } from "lucide-react";
import Link from "next/link";

const classes = [
  { id: 1, name: 'Math 4A', subject: 'Mathematics', students: 28, schedule: 'Mon · Wed · Fri · 9:00–10:00', avgAttention: 78, nextSession: 'Today, 9:00 AM',      topics: ['Algebra', 'Geometry', 'Fractions']          },
  { id: 2, name: 'Math 3B', subject: 'Mathematics', students: 24, schedule: 'Tue · Thu · 10:00–11:00',      avgAttention: 82, nextSession: 'Tomorrow, 10:00 AM', topics: ['Numbers', 'Patterns', 'Measurement']        },
  { id: 3, name: 'Math 5C', subject: 'Mathematics', students: 30, schedule: 'Mon · Wed · 14:00–15:00',      avgAttention: 71, nextSession: 'Monday, 2:00 PM',    topics: ['Decimals', 'Percentages', 'Statistics']    },
  { id: 4, name: 'Math 2A', subject: 'Mathematics', students: 22, schedule: 'Fri · 11:00–12:00',            avgAttention: 88, nextSession: 'Friday, 11:00 AM',   topics: ['Addition', 'Subtraction', 'Shapes']         },
];

export default function TeacherClassesPage() {
  return (
    <div className="p-8 space-y-8 max-w-[1600px] mx-auto animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Academic Workspaces</h1>
          <p className="text-slate-400 text-sm font-medium mt-1">Manage and orchestrate learning environments for 104 active students</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group hidden md:block">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#54C3EF] transition-colors" />
            <input 
              type="text" 
              placeholder="Search classes..." 
              className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-4 focus:ring-[#54C3EF]/10 focus:border-[#54C3EF] transition-all w-48 lg:w-64 shadow-sm"
            />
          </div>
          <button className="px-5 py-2.5 bg-gradient-to-r from-[#54C3EF] to-[#2BB5E8] text-white font-bold rounded-xl shadow-lg shadow-[#54C3EF]/20 hover:shadow-xl hover:-translate-y-0.5 transition-all text-sm flex items-center gap-2">
            <Plus size={16} strokeWidth={3} /> Create Workspace
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-6">
        {classes.map((cls, idx) => (
          <div 
            key={cls.id} 
            className="bg-white rounded-3xl border border-slate-100 overflow-hidden hover:border-[#54C3EF]/30 transition-all hover:shadow-xl hover:shadow-[#54C3EF]/5 group flex flex-col h-full animate-slide-up"
            style={{ animationDelay: `${idx * 100}ms` }}
          >
            {/* Header Card */}
            <div className="bg-gradient-to-br from-[#54C3EF] to-[#2BB5E8] px-6 py-5 text-white relative overflow-hidden">
               <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-xl group-hover:scale-150 transition-transform duration-700" />
               <div className="relative z-10 flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-black tracking-tight">{cls.name}</h2>
                    <p className="text-white/80 text-xs font-bold uppercase tracking-widest mt-1">{cls.subject}</p>
                  </div>
                  <div className="bg-white/20 backdrop-blur-md text-white text-[10px] font-black px-2.5 py-1.5 rounded-lg border border-white/20 uppercase tracking-widest">
                    Active
                  </div>
               </div>
               <div className="relative z-10 mt-6 flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Users size={14} className="text-white/70" />
                    <span className="text-xs font-bold text-white/90">{cls.students} Enrollments</span>
                  </div>
               </div>
            </div>

            {/* Body Card */}
            <div className="p-6 flex-1 flex flex-col">
              <div className="space-y-4 flex-1">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 italic">Attention Index</span>
                        <div className="flex items-center gap-3">
                            <span className="text-3xl font-black text-slate-800 tracking-tight">{cls.avgAttention}%</span>
                            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                        </div>
                    </div>
                    <div className="text-right">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Next Session</span>
                        <div className="flex items-center gap-1.5 justify-end mt-1 text-slate-600">
                            <Calendar size={12} className="text-[#54C3EF]" />
                            <span className="text-xs font-bold">{cls.nextSession.split(',')[0]}</span>
                        </div>
                        <p className="text-[11px] font-medium text-slate-400 mt-0.5">{cls.nextSession.split(',')[1]}</p>
                    </div>
                </div>

                <div className="h-1.5 bg-slate-50 rounded-full overflow-hidden border border-slate-100 shadow-inner">
                  <div 
                    className="h-full bg-gradient-to-r from-[#54C3EF] to-[#2BB5E8] rounded-full transition-all duration-1000 group-hover:scale-x-105 origin-left" 
                    style={{ width: `${cls.avgAttention}%` }} 
                  />
                </div>

                <div className="flex flex-wrap gap-1.5 py-2">
                  {cls.topics.map(topic => (
                    <span key={topic} className="bg-slate-50 text-slate-500 text-[10px] font-bold px-2.5 py-1.5 rounded-lg border border-slate-100 uppercase tracking-widest group-hover:bg-[#54C3EF]/5 group-hover:border-[#54C3EF]/10 transition-colors">
                      {topic}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3 mt-8">
                <Link href="/teacher/analytics" className="flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-50 text-slate-600 text-xs font-bold hover:bg-slate-100 border border-slate-100 transition-all active:scale-95 shadow-sm">
                  <BarChart2 size={14} className="text-[#54C3EF]" /> Insights
                </Link>
                <Link href="/teacher/students" className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#54C3EF]/5 text-[#54C3EF] text-xs font-bold hover:bg-[#54C3EF]/10 border border-[#54C3EF]/10 transition-all active:scale-95 shadow-sm">
                  <Users size={14} /> Roster
                </Link>
              </div>
              
              <button className="w-full mt-3 py-3 rounded-xl border border-dashed border-slate-200 text-slate-300 text-[11px] font-bold uppercase tracking-widest hover:border-[#54C3EF]/50 hover:text-[#54C3EF] transition-all">
                Configure Classroom Environment
              </button>
            </div>
          </div>
        ))}

        {/* Empty State / Add Card */}
        <button className="h-full min-h-[400px] rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50/50 hover:bg-[#54C3EF]/5 hover:border-[#54C3EF]/30 transition-all flex flex-col items-center justify-center group gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white border border-slate-100 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                <Plus size={24} className="text-slate-300 group-hover:text-[#54C3EF]" strokeWidth={3} />
            </div>
            <div className="text-center">
                <p className="text-slate-400 font-bold text-sm tracking-tight group-hover:text-[#54C3EF]">Scale Academic Offering</p>
                <p className="text-[11px] font-bold text-slate-300 uppercase tracking-widest mt-1">Initialize new classroom</p>
            </div>
        </button>
      </div>
    </div>
  );
}
