"use client";

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area,
} from "recharts";
import { RefreshCw } from "lucide-react";
import { useMemo } from "react";

const engagementData = [
  { day: "Mon", engagement: 72, attention: 65 },
  { day: "Tue", engagement: 78, attention: 71 },
  { day: "Wed", engagement: 65, attention: 58 },
  { day: "Thu", engagement: 82, attention: 77 },
  { day: "Fri", engagement: 88, attention: 84 },
  { day: "Sat", engagement: 60, attention: 55 },
  { day: "Sun", engagement: 70, attention: 68 },
];

const environmentData = [
  { time: "8:00", noise: 45, co2: 420, light: 80 },
  { time: "9:00", noise: 60, co2: 480, light: 78 },
  { time: "10:00", noise: 55, co2: 510, light: 82 },
  { time: "11:00", noise: 70, co2: 560, light: 75 },
  { time: "12:00", noise: 75, co2: 590, light: 70 },
  { time: "13:00", noise: 50, co2: 480, light: 85 },
  { time: "14:00", noise: 65, co2: 530, light: 80 },
  { time: "15:00", noise: 58, co2: 505, light: 78 },
];

const attentionData = [
  { class: "Math A", score: 82 },
  { class: "Science B", score: 67 },
  { class: "English C", score: 91 },
  { class: "History A", score: 74 },
  { class: "Art B", score: 88 },
  { class: "PE C", score: 95 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          background: "#fff",
          borderRadius: "12px",
          padding: "12px 16px",
          border: "1px solid #ECEEF4",
          boxShadow: "0 4px 16px rgba(0,0,0,0.07)",
        }}
      >
        <p style={{ fontSize: "11px", fontWeight: 600, color: "#64748b", marginBottom: "8px" }}>{label}</p>
        {payload.map((entry: any, idx: number) => (
          <div key={`${entry.name}-${idx}`} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: entry.color }} />
            <span style={{ fontSize: "12px", color: "#64748b" }}>{entry.name}: </span>
            <span style={{ fontSize: "12px", fontWeight: 600, color: "#334155" }}>{entry.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export function AnalyticsSection() {
  const uid = useMemo(() => Math.random().toString(36).substring(7), []);
  const engGradId = `engGrad-${uid}`;
  const attGradId = `attGrad-${uid}`;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Top row: Engagement + Attention */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "16px" }}>
        {/* Engagement Trends */}
        <div style={{ background: "#fff", borderRadius: "16px", padding: "24px", border: "1px solid #ECEEF4" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
            <div>
              <h3 style={{ fontWeight: 600, fontSize: "0.9rem", color: "#334155" }}>
                Student Engagement Trends
              </h3>
              <p style={{ fontSize: "12px", color: "#94a3b8", marginTop: "2px" }}>Weekly engagement & attention scores</p>
            </div>
            <button
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "12px",
                color: "#94a3b8",
                background: "transparent",
                border: "none",
                cursor: "pointer",
                padding: "6px 12px",
                borderRadius: "8px",
              }}
            >
              <RefreshCw style={{ width: "13px", height: "13px" }} />
              Refresh
            </button>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#81D4FA" }} />
              <span style={{ fontSize: "12px", color: "#64748b" }}>Engagement</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#CBD5E1" }} />
              <span style={{ fontSize: "12px", color: "#64748b" }}>Attention</span>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={engagementData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id={engGradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#81D4FA" stopOpacity={0.12} />
                  <stop offset="95%" stopColor="#81D4FA" stopOpacity={0} />
                </linearGradient>
                <linearGradient id={attGradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#94A3B8" stopOpacity={0.10} />
                  <stop offset="95%" stopColor="#94A3B8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F3F7" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} domain={[40, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="engagement" name="Engagement" stroke="#81D4FA" strokeWidth={2} fill={`url(#${engGradId})`} dot={{ r: 3, fill: "#81D4FA", strokeWidth: 0 }} activeDot={{ r: 4 }} />
              <Area type="monotone" dataKey="attention" name="Attention" stroke="#CBD5E1" strokeWidth={2} fill={`url(#${attGradId})`} dot={{ r: 3, fill: "#CBD5E1", strokeWidth: 0 }} activeDot={{ r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Attention Score by Class */}
        <div style={{ background: "#fff", borderRadius: "16px", padding: "24px", border: "1px solid #ECEEF4" }}>
          <div style={{ marginBottom: "20px" }}>
            <h3 style={{ fontWeight: 600, fontSize: "0.9rem", color: "#334155" }}>
              Attention Score
            </h3>
            <p style={{ fontSize: "12px", color: "#94a3b8", marginTop: "2px" }}>By classroom — today</p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {attentionData.map((item) => {
              const color =
                item.score >= 85
                  ? { bar: "#81D4FA", text: "#0277BD", bg: "#E1F5FE" }
                  : item.score >= 70
                  ? { bar: "#14B8A6", text: "#0D9488", bg: "#F0FDF9" }
                  : { bar: "#F59E0B", text: "#D97706", bg: "#FFFBEB" };
              return (
                <div key={item.class}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span style={{ fontSize: "12.5px", fontWeight: 500, color: "#475569" }}>{item.class}</span>
                    <span
                      style={{
                        borderRadius: "9999px",
                        padding: "2px 8px",
                        fontSize: "11px",
                        fontWeight: 600,
                        background: color.bg,
                        color: color.text,
                      }}
                    >
                      {item.score}%
                    </span>
                  </div>
                  <div style={{ height: "6px", borderRadius: "9999px", overflow: "hidden", background: "#F1F3F7" }}>
                    <div
                      style={{
                        height: "100%",
                        borderRadius: "9999px",
                        width: `${item.score}%`,
                        background: color.bar,
                        transition: "width 0.5s ease",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Classroom Environment */}
      <div style={{ background: "#fff", borderRadius: "16px", padding: "24px", border: "1px solid #ECEEF4" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
          <div>
            <h3 style={{ fontWeight: 600, fontSize: "0.9rem", color: "#334155" }}>
              Classroom Environment
            </h3>
            <p style={{ fontSize: "12px", color: "#94a3b8", marginTop: "2px" }}>Noise level (dB) · CO₂ (ppm) · Light (%) — Today</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            {[
              { color: "#C084FC", label: "Noise (dB)" },
              { color: "#6366F1", label: "CO₂ (ppm)" },
              { color: "#FBBF24", label: "Light (%)" },
            ].map((l) => (
              <div key={l.label} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: l.color }} />
                <span style={{ fontSize: "12px", color: "#94a3b8" }}>{l.label}</span>
              </div>
            ))}
          </div>
        </div>

        <ResponsiveContainer width="100%" height={170}>
          <LineChart data={environmentData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F3F7" vertical={false} />
            <XAxis dataKey="time" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="noise" name="Noise (dB)" stroke="#C084FC" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
            <Line type="monotone" dataKey="co2" name="CO₂ (ppm)" stroke="#6366F1" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
            <Line type="monotone" dataKey="light" name="Light (%)" stroke="#FBBF24" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
