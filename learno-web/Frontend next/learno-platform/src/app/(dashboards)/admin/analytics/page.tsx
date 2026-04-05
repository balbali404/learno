"use client";

import { BarChart3, TrendingUp, Users, Clock, Brain } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from "recharts";
import { useMemo } from "react";

const weeklyData = [
  { day: "Mon", engagement: 72, attention: 65, alerts: 8 },
  { day: "Tue", engagement: 78, attention: 71, alerts: 5 },
  { day: "Wed", engagement: 65, attention: 58, alerts: 12 },
  { day: "Thu", engagement: 82, attention: 77, alerts: 4 },
  { day: "Fri", engagement: 88, attention: 84, alerts: 3 },
];

const classPerformance = [
  { name: "1A", score: 88 }, { name: "2B", score: 72 }, { name: "3A", score: 91 },
  { name: "4B", score: 65 }, { name: "5C", score: 78 }, { name: "1B", score: 84 },
];

const keyMetrics = [
  { icon: Users, label: "Avg. Engagement", value: "77%", change: "+5.2%", color: "#81D4FA", bg: "#E1F5FE" },
  { icon: Brain, label: "Avg. Attention", value: "71%", change: "+3.1%", color: "#8B5CF6", bg: "#F5F3FF" },
  { icon: Clock, label: "Avg. Focus Duration", value: "22 min", change: "+2 min", color: "#14B8A6", bg: "#F0FDF9" },
  { icon: TrendingUp, label: "Weekly Improvement", value: "+8.4%", change: "vs last week", color: "#22C55E", bg: "#F0FDF4" },
];

export default function AnalyticsPage() {
  const uid = useMemo(() => Math.random().toString(36).substring(7), []);

  return (
    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div>
        <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#1e293b" }}>Analytics & Insights</h2>
        <p style={{ fontSize: "13px", color: "#94a3b8", marginTop: "2px" }}>AI-powered engagement, attention, and environmental analytics</p>
      </div>

      {/* Key metrics */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" }}>
        {keyMetrics.map((m, i) => {
          const Icon = m.icon;
          return (
            <div key={m.label} className={`hover-lift animate-scale-in delay-${i + 1}`} style={{ background: "#fff", borderRadius: "16px", padding: "20px", border: "1px solid #ECEEF4" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                <div style={{ width: "36px", height: "36px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: m.bg }}>
                  <Icon style={{ width: "18px", height: "18px", color: m.color }} />
                </div>
                <p style={{ fontSize: "12px", color: "#94a3b8" }}>{m.label}</p>
              </div>
              <p style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1e293b" }}>{m.value}</p>
              <p style={{ fontSize: "12px", color: "#22C55E", marginTop: "4px" }}>{m.change}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="animate-fade-in-up delay-3" style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: "16px" }}>
        {/* Weekly Trends */}
        <div style={{ background: "#fff", borderRadius: "16px", padding: "24px", border: "1px solid #ECEEF4" }}>
          <h3 style={{ fontWeight: 600, fontSize: "0.9rem", color: "#334155", marginBottom: "4px" }}>Weekly Engagement Trends</h3>
          <p style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "20px" }}>Engagement vs Attention over the past week</p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={weeklyData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id={`eg-${uid}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#81D4FA" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#81D4FA" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F3F7" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Area type="monotone" dataKey="engagement" stroke="#81D4FA" strokeWidth={2} fill={`url(#eg-${uid})`} />
              <Area type="monotone" dataKey="attention" stroke="#CBD5E1" strokeWidth={2} fill="transparent" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Class Performance */}
        <div style={{ background: "#fff", borderRadius: "16px", padding: "24px", border: "1px solid #ECEEF4" }}>
          <h3 style={{ fontWeight: 600, fontSize: "0.9rem", color: "#334155", marginBottom: "4px" }}>Class Performance</h3>
          <p style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "20px" }}>Average attention score by class</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={classPerformance} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F3F7" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="score" fill="#81D4FA" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
