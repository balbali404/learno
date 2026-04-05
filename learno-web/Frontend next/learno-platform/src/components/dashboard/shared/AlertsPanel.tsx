"use client";

import { AlertTriangle, Wind, Sun, Volume2, Clock, ChevronRight } from "lucide-react";

const alerts = [
  {
    id: 1, icon: AlertTriangle, iconBg: "#FFFBEB", iconColor: "#F59E0B",
    badge: { bg: "#FFFBEB", color: "#D97706", label: "Attention" },
    title: "Low attention detected",
    desc: "Class 3B — Math session. 6 students showing reduced focus.",
    time: "3 min ago", priority: "medium",
  },
  {
    id: 2, icon: Wind, iconBg: "#EFF6FF", iconColor: "#3B82F6",
    badge: { bg: "#EFF6FF", color: "#2563EB", label: "CO₂ Alert" },
    title: "High CO₂ levels",
    desc: "Room 12 — CO₂ at 620ppm. Consider ventilation.",
    time: "9 min ago", priority: "medium",
  },
  {
    id: 3, icon: Volume2, iconBg: "#F5F3FF", iconColor: "#8B5CF6",
    badge: { bg: "#F5F3FF", color: "#7C3AED", label: "Noise" },
    title: "Elevated noise level",
    desc: "Hallway B — Noise at 78dB. Above comfort threshold.",
    time: "15 min ago", priority: "low",
  },
  {
    id: 4, icon: Sun, iconBg: "#FEFCE8", iconColor: "#EAB308",
    badge: { bg: "#FEFCE8", color: "#CA8A04", label: "Lighting" },
    title: "Insufficient lighting",
    desc: "Room 7A — Light below 60%. May affect student reading.",
    time: "22 min ago", priority: "low",
  },
  {
    id: 5, icon: AlertTriangle, iconBg: "#FFF1F2", iconColor: "#F43F5E",
    badge: { bg: "#FFF1F2", color: "#E11D48", label: "Urgent" },
    title: "Sustained disengagement",
    desc: "Class 5A — Engagement dropped below 50% for 20 min.",
    time: "28 min ago", priority: "high",
  },
];

const borderColors: Record<string, string> = {
  high: "#FCA5A5", medium: "#FCD34D", low: "#E2E8F0",
};

export function AlertsPanel() {
  return (
    <div style={{ background: "#fff", borderRadius: "16px", overflow: "hidden", border: "1px solid #ECEEF4" }}>
      {/* Header */}
      <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #ECEEF4" }}>
        <div>
          <h3 style={{ fontWeight: 600, fontSize: "0.9rem", color: "#334155" }}>
            Alerts & Insights
          </h3>
          <p style={{ fontSize: "12px", color: "#94a3b8", marginTop: "2px" }}>Real-time classroom monitoring</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ width: "6px", height: "6px", background: "#34d399", borderRadius: "50%", animation: "pulse 2s infinite" }} />
          <span style={{ fontSize: "12px", fontWeight: 500, color: "#059669" }}>Live</span>
          <button style={{ marginLeft: "4px", display: "flex", alignItems: "center", gap: "2px", cursor: "pointer", padding: "4px 8px", borderRadius: "8px", fontSize: "12px", color: "#0277BD", background: "transparent", border: "none" }}>
            View all
            <ChevronRight style={{ width: "13px", height: "13px" }} />
          </button>
        </div>
      </div>

      {/* Alert list */}
      <div>
        {alerts.map((alert) => {
          const Icon = alert.icon;
          return (
            <div
              key={alert.id}
              style={{
                padding: "14px 20px",
                borderTop: "1px solid #F4F5F8",
                borderLeft: `2px solid ${borderColors[alert.priority]}`,
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
                <div
                  style={{
                    width: "32px", height: "32px", borderRadius: "12px",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: alert.iconBg, flexShrink: 0, marginTop: "2px",
                  }}
                >
                  <Icon style={{ width: "15px", height: "15px", color: alert.iconColor }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "2px" }}>
                    <span
                      style={{
                        borderRadius: "9999px", padding: "2px 8px",
                        fontSize: "11px", fontWeight: 600,
                        background: alert.badge.bg, color: alert.badge.color,
                      }}
                    >
                      {alert.badge.label}
                    </span>
                    <span style={{ fontSize: "11px", color: "#94a3b8", display: "flex", alignItems: "center", gap: "4px" }}>
                      <Clock style={{ width: "10px", height: "10px" }} />
                      {alert.time}
                    </span>
                  </div>
                  <p style={{ fontSize: "13px", fontWeight: 600, color: "#334155" }}>{alert.title}</p>
                  <p style={{ fontSize: "12px", color: "#94a3b8", marginTop: "2px", lineHeight: 1.5 }}>{alert.desc}</p>
                </div>
                <button
                  style={{
                    padding: "4px 8px", borderRadius: "8px",
                    fontSize: "12px", fontWeight: 600, color: "#0277BD",
                    background: "transparent", border: "none", cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  Review
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}