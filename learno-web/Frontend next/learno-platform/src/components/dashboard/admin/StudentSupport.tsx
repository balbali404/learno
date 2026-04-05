"use client";

import { Heart, Activity, Clipboard, ChevronRight, User } from "lucide-react";

const needsAttention = [
  { name: "Amir K.", class: "4B", flag: "Sustained low attention", flagBg: "#FFFBEB", flagColor: "#D97706", avatarBg: "#FFFBEB", avatarColor: "#F59E0B", avatar: "AK" },
  { name: "Leila M.", class: "3A", flag: "Sensory sensitivity noted", flagBg: "#F5F3FF", flagColor: "#7C3AED", avatarBg: "#F5F3FF", avatarColor: "#8B5CF6", avatar: "LM" },
  { name: "Rami S.", class: "5C", flag: "Engagement below 50%", flagBg: "#FFF1F2", flagColor: "#E11D48", avatarBg: "#FFF1F2", avatarColor: "#F43F5E", avatar: "RS" },
  { name: "Yasmine T.", class: "2D", flag: "Frequent distraction flags", flagBg: "#EFF6FF", flagColor: "#2563EB", avatarBg: "#EFF6FF", avatarColor: "#3B82F6", avatar: "YT" },
];

const behavioralPatterns = [
  { label: "Peak distraction window", value: "10:30 – 11:00 AM", icon: "⏰" },
  { label: "Highest engagement day", value: "Friday", icon: "📈" },
  { label: "Avg. attention span", value: "22 min", icon: "🧠" },
  { label: "Noise-linked drops", value: "3 events today", icon: "🔊" },
];

const interventions = [
  { student: "Amir K.", type: "Focus Mode activated", status: "active", date: "Today" },
  { student: "Leila M.", type: "Specialist referral", status: "pending", date: "Yesterday" },
  { student: "Rami S.", type: "Engagement review", status: "done", date: "Mar 22" },
];

const statusStyle: Record<string, { bg: string; color: string }> = {
  active: { bg: "#F0FDF9", color: "#0D9488" },
  pending: { bg: "#FFFBEB", color: "#D97706" },
  done: { bg: "#F8FAFC", color: "#64748B" },
};

export function StudentSupport() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
      {/* Students needing attention */}
      <div style={{ background: "#fff", borderRadius: "16px", overflow: "hidden", border: "1px solid #ECEEF4" }}>
        <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #ECEEF4" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", background: "#FFFBEB" }}>
              <Heart style={{ width: "15px", height: "15px", color: "#F59E0B" }} />
            </div>
            <div>
              <p style={{ fontSize: "13.5px", fontWeight: 600, color: "#334155" }}>Needs Attention</p>
              <p style={{ fontSize: "12px", color: "#94a3b8" }}>4 students flagged</p>
            </div>
          </div>
          <button style={{ cursor: "pointer", padding: "4px 8px", borderRadius: "8px", fontSize: "12px", fontWeight: 600, color: "#0277BD", background: "transparent", border: "none" }}>
            + New
          </button>
        </div>
        <div>
          {needsAttention.map((s) => (
            <div key={s.name} style={{ padding: "12px 20px", display: "flex", alignItems: "center", gap: "12px", borderTop: "1px solid #F4F5F8" }}>
              <div style={{ width: "32px", height: "32px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: s.avatarBg, flexShrink: 0 }}>
                <span style={{ fontSize: "11px", fontWeight: 700, color: s.avatarColor }}>{s.avatar}</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: "13px", fontWeight: 600, color: "#334155" }}>{s.name}</p>
                <p style={{ fontSize: "12px", color: "#94a3b8" }}>Class {s.class}</p>
              </div>
              <span style={{ borderRadius: "9999px", padding: "2px 8px", fontSize: "10.5px", fontWeight: 500, background: s.flagBg, color: s.flagColor, maxWidth: "90px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", textAlign: "right" }}>
                {s.flag}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Behavioral Patterns */}
      <div style={{ background: "#fff", borderRadius: "16px", overflow: "hidden", border: "1px solid #ECEEF4" }}>
        <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: "10px", borderBottom: "1px solid #ECEEF4" }}>
          <div style={{ width: "32px", height: "32px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", background: "#F5F3FF" }}>
            <Activity style={{ width: "15px", height: "15px", color: "#8B5CF6" }} />
          </div>
          <div>
            <p style={{ fontSize: "13.5px", fontWeight: 600, color: "#334155" }}>Behavioral Patterns</p>
            <p style={{ fontSize: "12px", color: "#94a3b8" }}>AI-detected insights</p>
          </div>
        </div>
        <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: "10px" }}>
          {behavioralPatterns.map((p) => (
            <div key={p.label} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px", borderRadius: "12px", background: "#F8F9FB" }}>
              <span style={{ fontSize: "15px" }}>{p.icon}</span>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: "11.5px", color: "#94a3b8" }}>{p.label}</p>
                <p style={{ fontSize: "13px", fontWeight: 600, color: "#334155", marginTop: "2px" }}>{p.value}</p>
              </div>
            </div>
          ))}
          <div style={{ marginTop: "12px", padding: "12px", borderRadius: "12px", background: "#F0FDF9", border: "1px solid #CCFBF1" }}>
            <p style={{ fontSize: "12px", fontWeight: 600, color: "#0f766e" }}>💡 Insight</p>
            <p style={{ fontSize: "12px", color: "#0d9488", marginTop: "4px", lineHeight: 1.5 }}>
              Environmental noise correlates with 68% of attention drops this week.
            </p>
          </div>
        </div>
      </div>

      {/* Intervention Tracking */}
      <div style={{ background: "#fff", borderRadius: "16px", overflow: "hidden", border: "1px solid #ECEEF4" }}>
        <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #ECEEF4" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", background: "#F0FDF9" }}>
              <Clipboard style={{ width: "15px", height: "15px", color: "#14B8A6" }} />
            </div>
            <div>
              <p style={{ fontSize: "13.5px", fontWeight: 600, color: "#334155" }}>Intervention Tracking</p>
              <p style={{ fontSize: "12px", color: "#94a3b8" }}>3 active cases</p>
            </div>
          </div>
          <button style={{ fontSize: "12px", fontWeight: 600, color: "#0277BD", cursor: "pointer", padding: "4px 8px", borderRadius: "8px", background: "transparent", border: "none" }}>
            + New
          </button>
        </div>

        <div>
          {interventions.map((item) => {
            const s = statusStyle[item.status];
            return (
              <div key={item.student} style={{ padding: "14px 20px", borderTop: "1px solid #F4F5F8" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <User style={{ width: "13px", height: "13px", color: "#94a3b8" }} />
                    <span style={{ fontSize: "13px", fontWeight: 600, color: "#334155" }}>{item.student}</span>
                  </div>
                  <span style={{ fontSize: "12px", color: "#94a3b8" }}>{item.date}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <p style={{ fontSize: "12px", color: "#64748b" }}>{item.type}</p>
                  <span style={{ borderRadius: "9999px", padding: "2px 8px", fontSize: "11px", fontWeight: 600, background: s.bg, color: s.color }}>
                    {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ padding: "14px 20px", borderTop: "1px solid #ECEEF4", background: "#FAFBFC" }}>
          <button style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", cursor: "pointer", fontSize: "13px", fontWeight: 600, color: "#0277BD", background: "transparent", border: "none" }}>
            View all interventions
            <ChevronRight style={{ width: "14px", height: "14px" }} />
          </button>
        </div>
      </div>
    </div>
  );
}