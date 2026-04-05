"use client";

import React, { useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { RefreshCw } from "lucide-react";

const engagementData = [
  { time: '0m',  engagement: 72, attention: 68 },
  { time: '5m',  engagement: 80, attention: 75 },
  { time: '10m', engagement: 85, attention: 82 },
  { time: '15m', engagement: 78, attention: 74 },
  { time: '20m', engagement: 70, attention: 65 },
  { time: '25m', engagement: 62, attention: 58 },
  { time: '30m', engagement: 74, attention: 70 },
  { time: '35m', engagement: 82, attention: 79 },
  { time: '40m', engagement: 88, attention: 85 },
  { time: '45m', engagement: 84, attention: 80 },
];

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: any[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-md p-2.5 text-xs">
      <p className="font-medium text-slate-500 mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }} className="font-semibold">
          {p.name}: {p.value}%
        </p>
      ))}
    </div>
  );
}

export function EngagementTrend() {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  };

  return (
    <div className="xl:col-span-2 bg-white rounded-xl p-5 border border-slate-100 shadow-sm">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="font-semibold text-slate-800">Engagement Trend</h2>
          <p className="text-slate-400 text-xs mt-0.5">Live session · engagement & attention</p>
        </div>
        <button
          onClick={handleRefresh}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-600 transition-colors px-2.5 py-1.5 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-100"
        >
          <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>
      
      <div className="flex items-center gap-4 mb-3">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-[#54C3EF]" />
          <span className="text-xs text-slate-400">Engagement</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-slate-300" />
          <span className="text-xs text-slate-400">Attention</span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={190}>
        <AreaChart data={engagementData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="ov-engGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#54C3EF" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#54C3EF" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="ov-attGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#94a3b8" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#94a3b8" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" vertical={false} />
          <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <YAxis domain={[40, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <Tooltip content={<ChartTooltip />} />
          <Area type="monotone" dataKey="engagement" stroke="#54C3EF" strokeWidth={2} fill="url(#ov-engGrad)" dot={false} name="Engagement" />
          <Area type="monotone" dataKey="attention"  stroke="#94a3b8" strokeWidth={2} fill="url(#ov-attGrad)"  dot={false} name="Attention" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
