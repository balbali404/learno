"use client";

import React, { useState } from "react";
import { 
  Search, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  ChevronRight, 
  Filter
} from "lucide-react";

const allStudents = [
  { id: 1,  name: 'Lena Martins',   class: 'Math 4A', attention: 92, participation: 'High',   status: 'Focused',         avatar: 'LM', trend: 'up',      sessions: 18 },
  { id: 2,  name: 'Omar Khalid',    class: 'Math 4A', attention: 85, participation: 'Medium', status: 'Focused',         avatar: 'OK', trend: 'up',      sessions: 17 },
  { id: 3,  name: 'Sofia Chen',     class: 'Math 3B', attention: 47, participation: 'Low',    status: 'Needs Attention', avatar: 'SC', trend: 'down',    sessions: 15 },
  { id: 4,  name: 'Javier Ruiz',    class: 'Math 4A', attention: 71, participation: 'Medium', status: 'Neutral',         avatar: 'JR', trend: 'neutral', sessions: 18 },
  { id: 5,  name: 'Amina Diallo',   class: 'Math 5C', attention: 38, participation: 'Low',    status: 'Needs Attention', avatar: 'AD', trend: 'down',    sessions: 14 },
  { id: 6,  name: 'Lucas Weber',    class: 'Math 3B', attention: 88, participation: 'High',   status: 'Focused',         avatar: 'LW', trend: 'up',      sessions: 19 },
  { id: 7,  name: 'Priya Nair',     class: 'Math 5C', attention: 63, participation: 'Medium', status: 'Neutral',         avatar: 'PN', trend: 'neutral', sessions: 16 },
  { id: 8,  name: 'Ethan Brooks',   class: 'Math 2A', attention: 29, participation: 'Low',    status: 'Needs Attention', avatar: 'EB', trend: 'down',    sessions: 13 },
  { id: 9,  name: 'Yuki Tanaka',    class: 'Math 2A', attention: 95, participation: 'High',   status: 'Focused',         avatar: 'YT', trend: 'up',      sessions: 20 },
  { id: 10, name: 'Fatima Hassan',  class: 'Math 4A', attention: 77, participation: 'Medium', status: 'Neutral',         avatar: 'FH', trend: 'up',      sessions: 17 },
  { id: 11, name: 'Noah Klein',     class: 'Math 3B', attention: 55, participation: 'Low',    status: 'Neutral',         avatar: 'NK', trend: 'neutral', sessions: 15 },
  { id: 12, name: 'Isabella Ross',  class: 'Math 5C', attention: 83, participation: 'High',   status: 'Focused',         avatar: 'IR', trend: 'up',      sessions: 18 },
];

function StatusBadge({ status }: { status: string }) {
  const cls =
    status === 'Focused'         ? 'bg-green-50 text-green-700' :
    status === 'Needs Attention' ? 'bg-amber-50 text-amber-700' :
    'bg-slate-100 text-slate-500';
  return (
    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${cls} border border-current/10`}>
      {status}
    </span>
  );
}

const FILTERS = ['All', 'Focused', 'Neutral', 'Needs Attention'];

export default function TeacherStudentsPage() {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  const focused = allStudents.filter(s => s.status === 'Focused').length;
  const neutral = allStudents.filter(s => s.status === 'Neutral').length;
  const needsAttn = allStudents.filter(s => s.status === 'Needs Attention').length;

  const filtered = allStudents.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.class.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'All' || s.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="p-8 space-y-8 max-w-[1600px] mx-auto animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Student Roster</h1>
          <p className="text-slate-400 text-sm font-medium mt-1">Monitor progress and engagement across {allStudents.length} enrolled students</p>
        </div>
        <button className="px-5 py-2.5 bg-gradient-to-r from-[#54C3EF] to-[#2BB5E8] text-white font-bold rounded-xl shadow-lg shadow-[#54C3EF]/20 hover:shadow-xl hover:-translate-y-0.5 transition-all text-sm">
          Download Report
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Fully Focused', count: focused, color: '#22c55e', bg: 'bg-green-50/50', border: 'border-green-100' },
          { label: 'Neutral Focus', count: neutral, color: '#64748b', bg: 'bg-slate-50/50', border: 'border-slate-100' },
          { label: 'Action Required', count: needsAttn, color: '#f59e0b', bg: 'bg-amber-50/50', border: 'border-amber-100' },
        ].map(item => (
          <div key={item.label} className={`rounded-2xl p-6 border ${item.border} ${item.bg} flex items-center justify-between shadow-sm`}>
            <div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">{item.label}</p>
              <p className="text-4xl font-black text-slate-800 tracking-tight">{item.count}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-white shadow-sm border border-slate-100">
              <div className="w-3 h-3 rounded-full animate-pulse" style={{ backgroundColor: item.color }} />
            </div>
          </div>
        ))}
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4 md:space-y-0 md:flex md:items-center md:justify-between gap-4">
        <div className="relative group flex-1 max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#54C3EF] transition-colors" />
          <input 
            type="text" 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            placeholder="Search students or classes..."
            className="w-full pl-11 pr-5 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-medium text-slate-600 focus:outline-none focus:ring-4 focus:ring-[#54C3EF]/10 focus:border-[#54C3EF] transition-all" 
          />
        </div>
        
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-2 text-slate-400">
            <Filter size={14} />
            <span className="text-xs font-bold uppercase tracking-wider">Filter:</span>
          </div>
          {FILTERS.map(status => (
            <button 
              key={status} 
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                filterStatus === status 
                  ? 'bg-[#54C3EF] text-white shadow-md shadow-[#54C3EF]/20' 
                  : 'bg-white border border-slate-200 text-slate-500 hover:border-[#54C3EF]/30 hover:text-[#54C3EF]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50">
              <tr className="border-b border-slate-100">
                {['Student', 'Class', 'Attention', 'Participation', 'Sessions', 'Status'].map(h => (
                  <th key={h} className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-6 py-5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map(student => (
                <tr key={student.id} className="hover:bg-slate-50/40 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-500 flex-shrink-0 group-hover:border-[#54C3EF]/30 group-hover:text-[#54C3EF] transition-colors">
                        {student.avatar}
                      </div>
                      <span className="text-sm font-bold text-slate-700 tracking-tight">{student.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 uppercase tracking-wider">
                      {student.class}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-1000 ${
                            student.attention >= 75 ? 'bg-green-400' : student.attention >= 50 ? 'bg-amber-400' : 'bg-red-400'
                          }`} 
                          style={{ width: `${student.attention}%` }} 
                        />
                      </div>
                      <span className={`text-sm font-black w-12 ${
                        student.attention >= 75 ? 'text-green-600' : student.attention >= 50 ? 'text-amber-600' : 'text-red-500'
                      }`}>
                        {student.attention}%
                      </span>
                      <div className="w-6 flex justify-center">
                        {student.trend === 'up' && <TrendingUp size={16} className="text-green-500" />}
                        {student.trend === 'down' && <TrendingDown size={16} className="text-red-400" />}
                        {student.trend === 'neutral' && <Minus size={16} className="text-slate-400" />}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-sm font-bold ${
                      student.participation === 'High' ? 'text-green-600' : 
                      student.participation === 'Medium' ? 'text-slate-500' : 
                      'text-amber-600'
                    }`}>
                      {student.participation}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
                      {student.sessions}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-between">
                      <StatusBadge status={student.status} />
                      <button className="p-2 text-slate-300 hover:text-[#54C3EF] transition-colors rounded-lg hover:bg-[#54C3EF]/5 ml-2">
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Empty State */}
          {filtered.length === 0 && (
            <div className="py-20 text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-4">
                <Search size={32} className="text-slate-200" />
              </div>
              <p className="text-slate-500 font-bold text-base">No students found</p>
              <p className="text-slate-400 text-sm font-medium mt-1">Try adjusting your search criteria or filter selection</p>
              <button 
                onClick={() => { setSearch(''); setFilterStatus('All'); }}
                className="mt-6 text-[#54C3EF] font-bold text-sm hover:underline"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
        
        {/* Footer */}
        <div className="px-6 py-5 border-t border-slate-100 bg-slate-50/30 flex items-center justify-between">
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">
            Showing {filtered.length} of {allStudents.length} Students
          </p>
          <div className="flex items-center gap-2">
            <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-400 cursor-not-allowed">
              Previous
            </button>
            <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-[#54C3EF] hover:border-[#54C3EF] transition-colors shadow-sm">
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
