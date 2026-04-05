'use client';

import { Users, Clock, BarChart2 } from 'lucide-react';

const classes = [
  { id: 1, name: 'Math 4A', subject: 'Mathematics', students: 28, schedule: 'Mon · Wed · Fri · 9:00–10:00', avgAttention: 78, nextSession: 'Today, 9:00 AM',      topics: ['Algebra', 'Geometry', 'Fractions']          },
  { id: 2, name: 'Math 3B', subject: 'Mathematics', students: 24, schedule: 'Tue · Thu · 10:00–11:00',      avgAttention: 82, nextSession: 'Tomorrow, 10:00 AM', topics: ['Numbers', 'Patterns', 'Measurement']        },
  { id: 3, name: 'Math 5C', subject: 'Mathematics', students: 30, schedule: 'Mon · Wed · 14:00–15:00',      avgAttention: 71, nextSession: 'Monday, 2:00 PM',    topics: ['Decimals', 'Percentages', 'Statistics']    },
  { id: 4, name: 'Math 2A', subject: 'Mathematics', students: 22, schedule: 'Fri · 11:00–12:00',            avgAttention: 88, nextSession: 'Friday, 11:00 AM',   topics: ['Addition', 'Subtraction', 'Shapes']         },
];

export function MyClassesContent() {
  return (
    <div className="p-6 max-w-screen-xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-800">My Classes</h1>
        <p className="text-slate-400 text-sm mt-1">Manage and monitor your active classes</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {classes.map(cls => (
          <div key={cls.id} className="bg-white rounded-xl border border-slate-100 overflow-hidden hover:border-slate-200 transition-all cursor-pointer group">
            <div className="bg-[#54C3EF] px-5 py-4 text-white">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-bold">{cls.name}</h2>
                  <p className="text-white/80 text-sm mt-0.5">{cls.subject}</p>
                </div>
                <span className="bg-white/20 text-white text-xs px-2.5 py-1 rounded-full">Active</span>
              </div>
              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-1.5"><Users size={13} className="text-white/70" /><span className="text-sm text-white/90">{cls.students} students</span></div>
                <div className="flex items-center gap-1.5"><Clock size={13} className="text-white/70" /><span className="text-sm text-white/90">{cls.schedule}</span></div>
              </div>
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs text-slate-400">Avg Attention</p>
                  <p className="text-2xl font-bold text-slate-800">{cls.avgAttention}%</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400">Next Session</p>
                  <p className="text-sm font-medium text-slate-600">{cls.nextSession}</p>
                </div>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden mb-4">
                <div className="h-full bg-[#54C3EF] rounded-full" style={{ width: `${cls.avgAttention}%` }} />
              </div>
              <div className="flex flex-wrap gap-1.5 mb-4">
                {cls.topics.map(topic => (
                  <span key={topic} className="bg-slate-100 text-slate-500 text-xs px-2.5 py-1 rounded-full">{topic}</span>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-slate-50 text-slate-600 text-sm hover:bg-slate-100 border border-slate-100 transition-colors">
                  <BarChart2 size={13} /> Analytics
                </button>
                <button className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#54C3EF]/10 text-[#54C3EF] text-sm hover:bg-[#54C3EF]/20 border border-[#54C3EF]/20 transition-colors">
                  <Users size={13} /> Students
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
