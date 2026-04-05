"use client";

import React from "react";
import { ChevronRight, Loader2, AlertCircle } from "lucide-react";
import type { SessionAlert } from "@/lib/api";

interface LiveAlertsProps {
  alerts?: SessionAlert[];
  isLoading?: boolean;
  wsAlerts?: SessionAlert[];
}

function AlertCard({ alert }: { alert: SessionAlert }) {
  const severity = alert.severity;
  const dot = severity === 'CRITICAL' ? 'bg-red-400' : severity === 'WARNING' ? 'bg-amber-400' : 'bg-[#54C3EF]';
  const text = severity === 'CRITICAL' ? 'text-red-700' : severity === 'WARNING' ? 'text-amber-700' : 'text-slate-600';

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    return `${Math.floor(diffMins / 60)} hrs ago`;
  };

  return (
    <div className="flex items-start gap-3 py-3 border-b border-slate-50 last:border-0">
      <div className={`w-1.5 h-1.5 rounded-full ${dot} mt-1.5 flex-shrink-0`} />
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${text}`}>{alert.message}</p>
        <p className="text-xs text-slate-400 mt-0.5">{formatTime(alert.createdAt)}</p>
      </div>
    </div>
  );
}

export function LiveAlerts({ alerts = [], isLoading, wsAlerts = [] }: LiveAlertsProps) {
  // Combine API alerts with real-time WebSocket alerts
  const allAlerts = [...wsAlerts, ...alerts].slice(0, 10);
  const newCount = wsAlerts.length;

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm flex flex-col h-full">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-semibold text-slate-800">Live Alerts</h2>
            <p className="text-slate-400 text-xs mt-0.5">Real-time signals</p>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-slate-300" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-semibold text-slate-800">Live Alerts</h2>
          <p className="text-slate-400 text-xs mt-0.5">Real-time signals</p>
        </div>
        {newCount > 0 && (
          <span className="bg-amber-50 text-amber-600 text-xs font-semibold px-2 py-0.5 rounded-full border border-amber-100 animate-pulse">
            {newCount} new
          </span>
        )}
      </div>
      <div className="flex-1 overflow-y-auto">
        {allAlerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-8">
            <AlertCircle className="w-8 h-8 text-slate-200 mb-2" />
            <p className="text-sm text-slate-400">No alerts</p>
            <p className="text-xs text-slate-300 mt-1">Session is running smoothly</p>
          </div>
        ) : (
          allAlerts.map((a, i) => <AlertCard key={a.id || i} alert={a} />)
        )}
      </div>
      <button className="mt-4 w-full text-xs text-[#54C3EF] font-medium py-2.5 rounded-lg hover:bg-slate-50 transition-colors border border-slate-100 flex items-center justify-center gap-1 group">
        View all <ChevronRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
      </button>
    </div>
  );
}
