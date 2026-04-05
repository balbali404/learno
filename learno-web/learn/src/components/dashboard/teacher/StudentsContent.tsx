'use client';

import { useState } from 'react';
import { Search, TrendingUp, TrendingDown, Minus } from 'lucide-react';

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
  return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}>{status}</span>;
}

const FILTERS = ['All', 'Focused', 'Neutral', 'Needs Attention'];

export function StudentsContent() {
  const [search, setSearch]             = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  const focused   = allStudents.filter(s => s.status === 'Focused').length;
  const neutral   = allStudents.filter(s => s.status === 'Neutral').length;
  const needsAttn = allStudents.filter(s => s.status === 'Needs Attention').length;

  const filtered = allStudents.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.class.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'All' || s.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="p-6 max-w-screen-xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-800">Students</h1>
        <p className="text-slate-400 text-sm mt-1">Monitor attention and participation across all students</p>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Focused',         count: focused,   text: 'text-green-600', bg: 'bg-green-50 border-green-100'  },
          { label: 'Neutral',         count: neutral,   text: 'text-slate-600', bg: 'bg-slate-50 border-slate-200'  },
          { label: 'Needs Attention', count: needsAttn, text: 'text-amber-600', bg: 'bg-amber-50 border-amber-100'  },
        ].map(item => (
          <div key={item.label} className={`rounded-xl p-4 border ${item.bg} text-center`}>
            <p className={`text-3xl font-bold ${item.text}`}>{item.count}</p>
            <p className="text-sm text-slate-400 mt-1">{item.label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-5">
        <div className="relative flex-1 min-w-48 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search students or class…"
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#54C3EF]/30 focus:border-[#54C3EF] transition-all" />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {FILTERS.map(status => (
            <button key={status} onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filterStatus === status ? 'bg-[#54C3EF] text-white' : 'bg-white border border-slate-200 text-slate-500 hover:border-slate-300'}`}>
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              {['Student', 'Class', 'Attention', 'Participation', 'Sessions', 'Status'].map(h => (
                <th key={h} className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-5 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.map(student => (
              <tr key={student.id} className="hover:bg-slate-50/60 transition-colors">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 flex-shrink-0">{student.avatar}</div>
                    <span className="text-sm font-medium text-slate-700">{student.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5"><span className="text-sm text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">{student.class}</span></td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${student.attention >= 75 ? 'bg-green-400' : student.attention >= 50 ? 'bg-amber-400' : 'bg-red-400'}`} style={{ width: `${student.attention}%` }} />
                    </div>
                    <span className={`text-sm font-semibold ${student.attention >= 75 ? 'text-green-600' : student.attention >= 50 ? 'text-amber-600' : 'text-red-500'}`}>{student.attention}%</span>
                    {student.trend === 'up'      && <TrendingUp   size={12} className="text-green-500" />}
                    {student.trend === 'down'    && <TrendingDown  size={12} className="text-red-400" />}
                    {student.trend === 'neutral' && <Minus        size={12} className="text-slate-400" />}
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`text-sm ${student.participation === 'High' ? 'text-green-600' : student.participation === 'Medium' ? 'text-slate-500' : 'text-amber-600'}`}>{student.participation}</span>
                </td>
                <td className="px-5 py-3.5"><span className="text-sm text-slate-400">{student.sessions}</span></td>
                <td className="px-5 py-3.5"><StatusBadge status={student.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="py-12 text-center text-slate-400 text-sm">No students match your search.</div>
        )}
      </div>
    </div>
  );
}
