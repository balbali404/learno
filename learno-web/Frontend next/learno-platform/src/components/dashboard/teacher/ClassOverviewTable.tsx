"use client";

import React from "react";
import { ChevronRight } from "lucide-react";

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

function StatusBadge({ status }: { status: string }) {
  const cls =
    status === 'Focused'         ? 'bg-green-50 text-green-700' :
    status === 'Needs Attention' ? 'bg-amber-50 text-amber-700' :
    'bg-slate-100 text-slate-500';
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${cls} border border-current/10`}>
      {status}
    </span>
  );
}

export function ClassOverviewTable() {
  return (
    <div className="bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-slate-800">Class Overview</h2>
          <p className="text-slate-400 text-xs mt-0.5">Math 4A · Session in progress</p>
        </div>
        <button className="text-xs text-[#54C3EF] font-semibold px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-1 group">
          View all <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50/50">
            <tr className="border-b border-slate-100">
              {['Student', 'Attention', 'Participation', 'Status'].map(h => (
                <th key={h} className="text-xs font-bold text-slate-400 uppercase tracking-widest px-6 py-4">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {students.map(s => (
              <tr key={s.id} className="hover:bg-slate-50/40 transition-colors group">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-500 flex-shrink-0 group-hover:border-[#54C3EF]/30 group-hover:text-[#54C3EF] transition-colors">
                      {s.avatar}
                    </div>
                    <span className="text-sm font-semibold text-slate-700">{s.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-1000 ${
                        s.attention >= 75 ? 'bg-green-400' : s.attention >= 50 ? 'bg-amber-400' : 'bg-red-400'
                      }`}
                        style={{ width: `${s.attention}%` }} />
                    </div>
                    <span className={`text-sm font-bold w-10 ${s.attention >= 75 ? 'text-green-600' : s.attention >= 50 ? 'text-amber-600' : 'text-red-500'}`}>
                      {s.attention}%
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm">
                  <span className={`font-medium ${
                    s.participation === 'High' ? 'text-green-600' : s.participation === 'Medium' ? 'text-slate-500' : 'text-amber-600'
                  }`}>
                    {s.participation}
                  </span>
                </td>
                <td className="px-6 py-4"><StatusBadge status={s.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
