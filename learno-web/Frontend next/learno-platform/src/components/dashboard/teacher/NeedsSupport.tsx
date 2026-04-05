"use client";

import React from "react";

const students = [
  { id: 1, name: 'Lena Martins',  attention: 92, participation: 'High',   status: 'Focused',         avatar: 'LM' },
  { id: 2, name: 'Omar Khalid',   attention: 85, participation: 'Medium', status: 'Focused',         avatar: 'OK' },
  { id: 3, name: 'Sofia Chen',    attention: 47, participation: 'Low',    status: 'Needs Attention', avatar: 'SC' },
  { id: 4, name: 'Javier Ruiz',   attention: 71, participation: 'Medium', status: 'Neutral',         avatar: 'JR' },
  { id: 5, name: 'Amina Diallo',  attention: 38, participation: 'Low',    status: 'Needs Attention', avatar: 'AD' },
  { id: 6, name: 'Lucas Weber',   attention: 88, participation: 'High',   status: 'Focused',         avatar: 'LW' },
  { id: 7, name: 'Priya Nair',    attention: 63, participation: 'Medium', status: 'Neutral',         avatar: 'PN' },
  { id: 8, name: 'Ethan Brooks',  attention: 29, participation: 'Low',    status: 'Needs Attention', avatar: 'EB' },
];

export function NeedsSupport() {
  const needsAttention = students.filter(s => s.status === 'Needs Attention');

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm h-full flex flex-col">
      <h2 className="font-semibold text-slate-800 mb-1">Needs Support</h2>
      <p className="text-slate-400 text-xs mb-4">Students with low attention</p>
      
      <div className="space-y-3 flex-1 overflow-y-auto pr-1">
        {needsAttention.map(s => (
          <div key={s.id} className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100 hover:bg-slate-100/80 transition-colors">
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 text-xs font-bold flex-shrink-0">
              {s.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-700 truncate">{s.name}</p>
              <p className="text-xs text-amber-600 font-medium">Attention: {s.attention}%</p>
            </div>
            <span className="text-[10px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full border border-amber-100 font-bold uppercase tracking-wider">
              Low
            </span>
          </div>
        ))}
      </div>
      
      <p className="text-[11px] text-slate-400 mt-4 bg-slate-50 rounded-lg px-3 py-2.5 border border-slate-100 leading-relaxed italic">
        Attention typically drops after 20 minutes of continuous lecture. Consider a re-engagement activity.
      </p>
    </div>
  );
}
