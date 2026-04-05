"use client";

import React, { useState } from "react";
import { Bell, AlertCircle, Info, CheckCircle, FileText, Search, Filter, Trash2, ShieldAlert, LucideIcon } from "lucide-react";

const allAlerts = [
  { id: 1, type: 'urgent',  category: 'Attention',   message: '3 students inactive for more than 4 minutes',              class: 'Math 4A', time: '8 min ago',  resolved: false },
  { id: 2, type: 'warning', category: 'Environment', message: 'Noise level rising above optimal range (62 dB)',            class: 'Math 4A', time: '12 min ago', resolved: false },
  { id: 3, type: 'warning', category: 'Attention',   message: 'Low attention detected in back row',                       class: 'Math 4A', time: '15 min ago', resolved: false },
  { id: 4, type: 'info',    category: 'Environment', message: 'CO₂ levels approaching threshold (450 ppm)',               class: 'Math 3B', time: '1 hr ago',   resolved: false },
  { id: 5, type: 'urgent',  category: 'Attention',   message: 'Engagement drop of 20% detected — possible disengagement', class: 'Math 5C', time: '2 hr ago',   resolved: true  },
  { id: 6, type: 'info',    category: 'System',      message: 'Session summary draft ready for your review',              class: 'Math 4A', time: '3 hr ago',   resolved: true  },
  { id: 7, type: 'warning', category: 'Attention',   message: '5 students showed low participation for 10+ minutes',      class: 'Math 2A', time: 'Yesterday',  resolved: true  },
  { id: 8, type: 'info',    category: 'Environment', message: 'Light quality improved — optimal for focus',               class: 'Math 3B', time: 'Yesterday',  resolved: true  },
];

const typeConfig: Record<string, { dot: string; text: string; badge: string, icon: LucideIcon }> = {
  urgent:  { dot: 'bg-red-400',   text: 'text-red-700',   badge: 'bg-red-50 text-red-700 border-red-100', icon: AlertCircle },
  warning: { dot: 'bg-amber-400', text: 'text-amber-700', badge: 'bg-amber-50 text-amber-700 border-amber-100', icon: AlertCircle },
  info:    { dot: 'bg-[#54C3EF]', text: 'text-slate-600', badge: 'bg-slate-100 text-slate-600 border-slate-200', icon: Info },
};

const FILTERS = ['All', 'Urgent', 'Warning', 'Info', 'Attention', 'Environment'];

export default function TeacherAlertsPage() {
  const [filter, setFilter]             = useState('All');
  const [showResolved, setShowResolved] = useState(false);

  const urgentCount  = allAlerts.filter(a => a.type === 'urgent'  && !a.resolved).length;
  const warningCount = allAlerts.filter(a => a.type === 'warning' && !a.resolved).length;
  const infoCount    = allAlerts.filter(a => a.type === 'info'    && !a.resolved).length;

  const filtered = allAlerts.filter(a => {
    const matchFilter   = filter === 'All' || a.type === filter.toLowerCase() || a.category === filter;
    const matchResolved = showResolved ? true : !a.resolved;
    return matchFilter && matchResolved;
  });

  return (
    <div className="p-8 space-y-8 max-w-[1600px] mx-auto animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Signal Intelligence Feed</h1>
          <p className="text-slate-400 text-sm font-medium mt-1">Real-time classroom telemetry and environmental quality alerts</p>
        </div>
        <div className="flex items-center gap-3">
            <button className="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl shadow-sm hover:bg-slate-50 transition-all text-sm flex items-center gap-2">
                Mark All Resolved
            </button>
            <button className="px-5 py-2.5 bg-slate-800 text-white font-bold rounded-xl shadow-lg shadow-slate-200 hover:bg-slate-900 transition-all text-sm flex items-center gap-2">
                Alert Settings
            </button>
        </div>
      </div>

      {/* Alert Level Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Critical Signals',   count: urgentCount,  color: '#ef4444', bg: 'bg-red-50/50', border: 'border-red-100', icon: ShieldAlert },
          { label: 'Warning Signals',  count: warningCount, color: '#f59e0b', bg: 'bg-amber-50/50', border: 'border-amber-100', icon: AlertCircle },
          { label: 'Information',      count: infoCount,    color: '#54C3EF', bg: 'bg-slate-50/50', border: 'border-slate-100', icon: Info },
        ].map(item => (
          <div key={item.label} className={`rounded-2xl p-6 border ${item.border} ${item.bg} flex items-center justify-between shadow-sm`}>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">{item.label}</p>
              <p className="text-4xl font-black text-slate-800 tracking-tight">{item.count}</p>
            </div>
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-white shadow-sm border ${item.border}`}>
              <item.icon size={20} style={{ color: item.color }} />
            </div>
          </div>
        ))}
      </div>

      {/* Control Surface */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4 md:space-y-0 md:flex md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide flex-1">
          <div className="flex items-center gap-1.5 px-3 py-2 text-slate-400 border-r border-slate-100 mr-2">
            <Filter size={14} />
            <span className="text-[10px] font-black uppercase tracking-wider whitespace-nowrap">Source:</span>
          </div>
          {FILTERS.map(f => (
            <button 
              key={f} 
              onClick={() => setFilter(f)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                filter === f 
                  ? 'bg-[#54C3EF] text-white shadow-md shadow-[#54C3EF]/20' 
                  : 'bg-white border border-slate-200 text-slate-500 hover:border-[#54C3EF]/30 hover:text-[#54C3EF]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <button 
          onClick={() => setShowResolved(!showResolved)}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all border shadow-sm ${
            showResolved 
              ? 'bg-slate-800 text-white border-slate-800' 
              : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
          }`}
        >
          {showResolved ? '✓ Showing Resolved Signals' : 'View Resolved Signals'}
        </button>
      </div>

      {/* Alert Feed */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="py-24 text-center bg-white rounded-3xl border-2 border-dashed border-slate-100 flex flex-col items-center justify-center shadow-sm">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                <CheckCircle size={40} className="text-slate-200" />
            </div>
            <p className="text-slate-500 font-black text-lg tracking-tight">System Status: Nominal</p>
            <p className="text-slate-400 text-sm font-medium mt-1">No active signals match your current focus parameters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filtered.map(alert => {
              const cfg = typeConfig[alert.type] || typeConfig.info;
              const Icon = cfg.icon;
              return (
                <div 
                  key={alert.id} 
                  className={`bg-white border border-slate-100 rounded-2xl p-5 flex items-start gap-5 transition-all hover:shadow-md hover:border-[#54C3EF]/20 group shadow-sm ${
                    alert.resolved ? 'opacity-60 bg-slate-50/50' : 'bg-white'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm border border-slate-50 ${cfg.badge}`}>
                    <Icon size={20} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap mb-2">
                       <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border ${cfg.badge}`}>
                        {alert.type}
                       </span>
                       <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-3 py-1 rounded-full border border-slate-100 uppercase tracking-widest">
                        {alert.category}
                       </span>
                       <span className="text-[10px] font-bold text-[#54C3EF] bg-[#54C3EF]/5 px-3 py-1 rounded-full border border-[#54C3EF]/10 uppercase tracking-widest">
                        {alert.class}
                       </span>
                       {alert.resolved && (
                         <span className="text-[10px] font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full border border-green-100 uppercase tracking-widest">
                            Resolved
                         </span>
                       )}
                    </div>
                    <p className="text-sm font-bold text-slate-700 tracking-tight group-hover:text-slate-900 transition-colors uppercase tracking-tight">
                        {alert.message}
                    </p>
                    <div className="flex items-center gap-2 mt-2 text-[11px] font-medium text-slate-400 italic">
                        <Clock className="w-3 h-3" />
                        <span>Latency: {alert.time}</span>
                    </div>
                  </div>

                  {!alert.resolved && (
                    <div className="flex items-center gap-2 self-center">
                        <button className="p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all border border-transparent hover:border-red-100">
                            <Trash2 size={16} />
                        </button>
                        <button className="flex items-center gap-2 text-xs font-bold text-white bg-slate-800 hover:bg-slate-900 px-5 py-3 rounded-xl transition-all shadow-md active:scale-95">
                            <CheckCircle size={14} /> Resolve Signal
                        </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="h-4" />
    </div>
  );
}

function Clock({ className }: { className?: string }) {
    return <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
}
