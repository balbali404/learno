"use client";

import React from "react";
import { Brain, Users, AlertTriangle, Activity, ShieldCheck, TrendingUp, TrendingDown, Minus, Loader2 } from "lucide-react";
import { useSessionDetails, useSessions } from "@/hooks/useTeacherData";

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: string;
  trend?: "up" | "down" | "neutral";
  trendLabel?: string;
  color: string;
  delay?: number;
  isLoading?: boolean;
}

export function StatCard({ icon: Icon, label, value, trend, trendLabel, color, delay = 0, isLoading }: StatCardProps) {
  const TrendIcon = trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;
  const isPositive = trend === "up";
  const isNegative = trend === "down";

  if (isLoading) {
    return (
      <div
        className="bg-white rounded-3xl p-6 border border-slate-100 flex flex-col gap-5 shadow-sm animate-pulse"
        style={{ animationDelay: `${delay}ms` }}
      >
        <div className="flex items-center justify-center h-24">
          <Loader2 className="w-6 h-6 animate-spin text-slate-300" />
        </div>
      </div>
    );
  }

  return (
    <div
      className="bg-white rounded-3xl p-6 border border-slate-100 flex flex-col gap-5 shadow-sm hover:shadow-xl hover:border-[#54C3EF]/30 transition-all hover:-translate-y-1 group animate-slide-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between">
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 group-hover:rotate-3"
          style={{
            background: `linear-gradient(135deg, ${color}, #54C3EF)`,
            boxShadow: `0 8px 16px -4px ${color}40`
          }}
        >
          <Icon size={22} className="text-white" strokeWidth={2.5} />
        </div>
        {trend && (
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border transition-colors ${
            isPositive ? 'bg-green-50 text-green-600 border-green-100' :
            isNegative ? 'bg-amber-50 text-amber-600 border-amber-100' :
            'bg-slate-50 text-slate-400 border-slate-100'
          }`}>
            <TrendIcon size={12} strokeWidth={3} />
            <span>{trendLabel}</span>
          </div>
        )}
      </div>
      <div>
        <p className="text-3xl font-black text-slate-800 tracking-tight leading-none tabular-nums group-hover:text-slate-900 transition-colors">
          {value}
        </p>
        <div className="flex items-center gap-2 mt-2">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] leading-none">
                {label}
            </p>
            <div className="h-px flex-1 bg-slate-50 group-hover:bg-[#54C3EF]/10 transition-colors" />
        </div>
      </div>
    </div>
  );
}

interface TeacherStatCardsProps {
  sessionId?: string | null;
}

// Mock stats for when no session data is available
const MOCK_STATS = {
  attentionScore: 78,
  engagementScore: 82,
  durationMinutes: 32,
  alertsCount: 3,
  silenceCount: 2,
};

export function TeacherStatCards({ sessionId }: TeacherStatCardsProps) {
  const { session, isLoading } = useSessionDetails(sessionId || null);
  const { currentSession } = useSessions();

  // Use session data if available, otherwise show mock defaults
  const activeSession = session || currentSession;
  const useMockData = !activeSession;

  const stats: (Omit<StatCardProps, "delay"> & { key: string })[] = [
    {
      key: "attn",
      icon: Brain,
      label: "Attention Index",
      value: activeSession?.engagementScore
        ? `${activeSession.engagementScore}%`
        : useMockData ? `${MOCK_STATS.attentionScore}%` : "—",
      trend: activeSession?.engagementBand === 'HIGH' ? "up" : activeSession?.engagementBand === 'LOW' ? "down" : "up",
      trendLabel: activeSession?.engagementBand || "HIGH",
      color: "#54C3EF",
      isLoading,
    },
    {
      key: "eng",
      icon: Activity,
      label: "Live Engagement",
      value: activeSession?.teacherRatio
        ? `${activeSession.teacherRatio}%`
        : useMockData ? `${MOCK_STATS.engagementScore}%` : "—",
      trend: "up",
      trendLabel: activeSession ? "LIVE" : useMockData ? "LIVE" : "IDLE",
      color: "#0369a1",
      isLoading,
    },
    {
      key: "attn_s",
      icon: Users,
      label: "Session Duration",
      value: activeSession?.durationMinutes
        ? `${activeSession.durationMinutes} min`
        : useMockData ? `${MOCK_STATS.durationMinutes} min` : "—",
      trend: "neutral",
      trendLabel: "NOMINAL",
      color: "#64748b",
      isLoading,
    },
    {
      key: "alerts",
      icon: AlertTriangle,
      label: "Active Alerts",
      value: activeSession?._count?.alerts?.toString()
        || activeSession?.alerts?.length?.toString()
        || (useMockData ? MOCK_STATS.alertsCount.toString() : "0"),
      trend: ((activeSession?._count?.alerts || 0) > 0 || (useMockData && MOCK_STATS.alertsCount > 0)) ? "down" : "up",
      trendLabel: ((activeSession?._count?.alerts || 0) > 0 || (useMockData && MOCK_STATS.alertsCount > 0)) ? "ATTENTION" : "CLEAR",
      color: "#f59e0b",
      isLoading,
    },
    {
      key: "env",
      icon: ShieldCheck,
      label: "Silence Events",
      value: activeSession?.silenceCount?.toString()
        || (useMockData ? MOCK_STATS.silenceCount.toString() : "0"),
      trend: (activeSession?.silenceCount || MOCK_STATS.silenceCount) <= 3 ? "up" : "down",
      trendLabel: (activeSession?.silenceCount || MOCK_STATS.silenceCount) <= 3 ? "OPTIMAL" : "MODERATE",
      color: "#10b981",
      isLoading,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
      {stats.map((s, i) => {
        const { key, ...rest } = s;
        return <StatCard key={key} {...rest} delay={i * 50} />;
      })}
    </div>
  );
}
