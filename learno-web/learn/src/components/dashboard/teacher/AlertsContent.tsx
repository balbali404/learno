'use client';

import { useState } from 'react';
import { Bell, AlertCircle, Info, CheckCircle, FileText } from 'lucide-react';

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

const typeConfig: Record<string, { dot: string; text: string; badge: string }> = {
  urgent:  { dot: 'bg-red-400',   text: 'text-red-700',   badge: 'bg-red-50 text-red-700 border-red-100'       },
  warning: { dot: 'bg-amber-400', text: 'text-amber-700', badge: 'bg-amber-50 text-amber-700 border-amber-100' },
  info:    { dot: 'bg-[#54C3EF]', text: 'text-slate-600', badge: 'bg-slate-100 text-slate-600 border-slate-200' },
};

const FILTERS = ['All', 'Urgent', 'Warning', 'Info', 'Attention', 'Environment'];

export function AlertsContent() {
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
    <div className="p-6 max-w-screen-xl mx-auto space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Alerts</h1>
          <p className="text-slate-400 text-sm mt-1">Real-time classroom signals and environmental alerts</p>
        </div>
        <span className="bg-amber-50 text-amber-700 text-sm font-semibold px-3 py-1.5 rounded-full border border-amber-100">
          {urgentCount + warningCount} unresolved
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Urgent',   count: urgentCount,  text: 'text-red-600',   bg: 'bg-red-50 border-red-100'     },
          { label: 'Warnings', count: warningCount, text: 'text-amber-600', bg: 'bg-amber-50 border-amber-100' },
          { label: 'Info',     count: infoCount,    text: 'text-slate-600', bg: 'bg-slate-50 border-slate-200' },
        ].map(item => (
          <div key={item.label} className={`rounded-xl p-4 border ${item.bg} text-center`}>
            <p className={`text-3xl font-bold ${item.text}`}>{item.count}</p>
            <p className="text-sm text-slate-400 mt-1">{item.label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filter === f ? 'bg-[#54C3EF] text-white' : 'bg-white border border-slate-200 text-slate-500 hover:border-slate-300'}`}>
            {f}
          </button>
        ))}
        <button onClick={() => setShowResolved(!showResolved)}
          className={`ml-auto px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${showResolved ? 'bg-slate-800 text-white border-slate-800' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'}`}>
          {showResolved ? '✓ Showing Resolved' : 'Show Resolved'}
        </button>
      </div>

      <div className="space-y-2">
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400 text-sm bg-white rounded-xl border border-slate-100">No alerts match the current filter.</div>
        )}
        {filtered.map(alert => {
          const cfg = typeConfig[alert.type];
          return (
            <div key={alert.id} className={`bg-white border border-slate-100 rounded-xl px-4 py-3.5 flex items-start gap-3 ${alert.resolved ? 'opacity-50' : ''}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot} mt-1.5 flex-shrink-0`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${cfg.badge}`}>{alert.type.charAt(0).toUpperCase() + alert.type.slice(1)}</span>
                  <span className="text-xs text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full border border-slate-100">{alert.category}</span>
                  <span className="text-xs text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full border border-slate-100">{alert.class}</span>
                  {alert.resolved && <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-100">Resolved</span>}
                </div>
                <p className="text-sm font-medium text-slate-700">{alert.message}</p>
                <p className="text-xs text-slate-400 mt-0.5">{alert.time}</p>
              </div>
              {!alert.resolved && (
                <button className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-green-600 bg-slate-50 hover:bg-green-50 border border-slate-200 hover:border-green-200 px-3 py-1.5 rounded-lg transition-all whitespace-nowrap flex-shrink-0">
                  <CheckCircle size={12} /> Resolve
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
