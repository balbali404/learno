"use client";

import React from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from "recharts";
import { TrendingUp, TrendingDown, Clock, Activity, Target, Award } from "lucide-react";

const weeklyData = [
  { day: 'Mon', engagement: 75, attention: 70, participation: 68 },
  { day: 'Tue', engagement: 82, attention: 78, participation: 74 },
  { day: 'Wed', engagement: 70, attention: 65, participation: 62 },
  { day: 'Thu', engagement: 85, attention: 82, participation: 80 },
  { day: 'Fri', engagement: 78, attention: 74, participation: 71 },
];

const radarData = [
  { subject: 'Attention',      A: 78 },
  { subject: 'Engagement',     A: 82 },
  { subject: 'Participation',  A: 71 },
  { subject: 'Comprehension',  A: 75 },
  { subject: 'Focus Duration', A: 68 },
  { subject: 'Interaction',    A: 85 },
];

const sessionHistory = [
  { date: 'Mar 26', class: 'Math 4A', duration: '45 min', avgAttn: 78, engagement: 82, status: 'Graded' },
  { date: 'Mar 25', class: 'Math 3B', duration: '50 min', avgAttn: 85, engagement: 88, status: 'Graded' },
  { date: 'Mar 24', class: 'Math 5C', duration: '45 min', avgAttn: 71, engagement: 74, status: 'Reviewed' },
  { date: 'Mar 22', class: 'Math 2A', duration: '40 min', avgAttn: 88, engagement: 90, status: 'Graded' },
  { date: 'Mar 21', class: 'Math 4A', duration: '45 min', avgAttn: 74, engagement: 77, status: 'Reviewed' },
];

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg p-3 text-xs">
      <p className="font-bold text-slate-800 mb-2 border-b border-slate-100 pb-1">{label}</p>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center justify-between gap-4 mb-0.5">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
            <span className="text-slate-500 font-medium">{p.name}</span>
          </div>
          <span className="font-bold text-slate-800">{p.value}%</span>
        </div>
      ))}
    </div>
  );
}

const COLORS = ['#54C3EF', '#94a3b8', '#cbd5e1'];

export default function TeacherAnalyticsPage() {
  return (
    <div className="p-8 space-y-8 max-w-[1600px] mx-auto animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Session Analytics</h1>
          <p className="text-slate-400 text-sm font-medium mt-1">Teaching performance metrics and historical focus trends</p>
        </div>
        <div className="flex items-center gap-3">
            <button className="px-4 py-2 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl shadow-sm hover:bg-slate-50 transition-all text-sm">
                Last 7 Days
            </button>
            <button className="px-5 py-2.5 bg-gradient-to-r from-[#54C3EF] to-[#2BB5E8] text-white font-bold rounded-xl shadow-lg shadow-[#54C3EF]/20 hover:shadow-xl hover:-translate-y-0.5 transition-all text-sm">
                Generate Insights
            </button>
        </div>
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Avg Attention', value: '78%', trend: '+4%', pos: true, icon: Target },
          { label: 'Avg Engagement', value: '82%', trend: '+6%', pos: true, icon: Activity },
          { label: 'Classes Completed', value: '18', trend: 'On Track', pos: true, icon: Award },
          { label: 'Talk Ratio', value: '70/30', trend: '-5%', pos: false, icon: Clock },
        ].map(item => (
          <div key={item.label} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center">
                <item.icon size={20} className="text-[#54C3EF]" />
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-lg ${item.pos ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'}`}>
                {item.trend}
              </span>
            </div>
            <div>
              <p className="text-3xl font-black text-slate-800 tracking-tight">{item.value}</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">{item.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Weekly Chart */}
        <div className="xl:col-span-2 bg-white rounded-2xl p-7 border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-base font-bold text-slate-800 tracking-tight">Weekly Performance</h2>
              <p className="text-xs font-medium text-slate-400 mt-1">Aggregated class metrics by session day</p>
            </div>
            <div className="flex items-center gap-4">
              {[{ color: COLORS[0], label: 'Engagement' }, { color: COLORS[1], label: 'Attention' }].map(i => (
                <div key={i.label} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: i.color }} />
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{i.label}</span>
                </div>
              ))}
            </div>
          </div>
          
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={weeklyData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }} barGap={6}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fontWeight: 700, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis domain={[50, 100]} tick={{ fontSize: 11, fontWeight: 700, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(84, 195, 239, 0.03)' }} />
              <Bar dataKey="engagement" fill={COLORS[0]} radius={[6, 6, 0, 0]} name="Engagement" barSize={32} />
              <Bar dataKey="attention"  fill={COLORS[1]} radius={[6, 6, 0, 0]} name="Attention"  barSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Radar Profile */}
        <div className="bg-white rounded-2xl p-7 border border-slate-100 shadow-sm flex flex-col">
          <h2 className="text-base font-bold text-slate-800 tracking-tight">Teaching Profile</h2>
          <p className="text-xs font-medium text-slate-400 mt-1 mb-6">Multi-dimensional session analysis</p>
          
          <div className="flex-1 flex items-center justify-center">
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="#f1f5f9" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fontWeight: 700, fill: '#64748b' }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar 
                  name="Score" 
                  dataKey="A" 
                  stroke="#54C3EF" 
                  fill="#54C3EF" 
                  fillOpacity={0.15} 
                  strokeWidth={2} 
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="mt-6 pt-6 border-t border-slate-50 grid grid-cols-2 gap-4">
             <div className="text-center">
                <p className="text-lg font-black text-[#54C3EF]">Top Tier</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Category</p>
             </div>
             <div className="text-center">
                <p className="text-lg font-black text-slate-800">85%</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Percentile</p>
             </div>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h2 className="text-base font-bold text-slate-800 tracking-tight">Recent Teaching Sessions</h2>
            <p className="text-[11px] font-medium text-slate-400 mt-0.5 uppercase tracking-widest">Historical performance log</p>
          </div>
          <button className="text-xs font-bold text-[#54C3EF] flex items-center gap-1 hover:underline">
            Full Audit Log
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100">
                {['Session Date', 'Classroom', 'Duration', 'Focus Score', 'Engagement', 'Status'].map(h => (
                  <th key={h} className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-6 py-5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {sessionHistory.map(session => (
                <tr key={`${session.date}-${session.class}`} className="hover:bg-slate-50/40 transition-colors group">
                  <td className="px-6 py-4">
                    <span className="text-sm font-bold text-slate-700 tracking-tight">{session.date}, 2026</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 uppercase tracking-wider">
                      {session.class}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-slate-500">
                      <Clock size={14} className="text-slate-300" />
                      <span className="text-sm font-medium">{session.duration}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${session.avgAttn >= 75 ? 'bg-green-400' : 'bg-amber-400'}`} 
                          style={{ width: `${session.avgAttn}%` }} 
                        />
                      </div>
                      <span className={`text-sm font-black w-10 ${session.avgAttn >= 75 ? 'text-green-600' : 'text-amber-600'}`}>
                        {session.avgAttn}%
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#54C3EF] rounded-full" style={{ width: `${session.engagement}%` }} />
                      </div>
                      <span className="text-sm font-black text-[#54C3EF] w-10">{session.engagement}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="bg-green-50 text-green-700 text-[10px] px-3 py-1.5 rounded-full font-bold uppercase tracking-wider border border-green-100/50">
                      {session.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
