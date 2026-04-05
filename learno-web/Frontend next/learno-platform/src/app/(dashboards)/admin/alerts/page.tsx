"use client";

import { AlertTriangle, Wind, Sun, Volume2, Clock, CheckCircle2, ChevronDown, Filter } from "lucide-react";

const allAlerts = [
  { id: 1, icon: AlertTriangle, type: "Attention", title: "Sustained low attention", desc: "Class 3B — Math session. 6 students showing reduced focus for over 15 minutes.", time: "3 min ago", priority: "high", status: "active", location: "Room 102" },
  { id: 2, icon: Wind, type: "Environment", title: "High CO₂ levels", desc: "Room 12 — CO₂ at 620ppm. Consider ventilation.", time: "18 min ago", priority: "medium", status: "active", location: "Room 12" },
  { id: 3, icon: Volume2, type: "Noise", title: "Elevated noise level", desc: "Hallway B — Noise at 78dB. Above comfort threshold.", time: "45 min ago", priority: "low", status: "active", location: "Hallway B" },
  { id: 4, icon: Sun, type: "Lighting", title: "Insufficient lighting", desc: "Room 7A — Light below 60%. May affect student reading.", time: "1 hr ago", priority: "low", status: "resolved", location: "Room 7A" },
  { id: 5, icon: AlertTriangle, type: "Behavior", title: "Frequent distraction", desc: "Student Yasmine T. showing repetitive distraction patterns.", time: "2 hrs ago", priority: "medium", status: "active", location: "Room 105" },
  { id: 6, icon: Wind, type: "Environment", title: "Temperature spike", desc: "Room 15 — Temperature reached 26°C.", time: "3 hrs ago", priority: "medium", status: "resolved", location: "Room 15" },
];

const priorityConfig: Record<string, { bg: string; color: string; border: string }> = {
  high: { bg: "#FFF1F2", color: "#E11D48", border: "#FCA5A5" },
  medium: { bg: "#FFFBEB", color: "#D97706", border: "#FCD34D" },
  low: { bg: "#F8FAFC", color: "#64748B", border: "#E2E8F0" },
};

const iconColors: Record<string, { bg: string; color: string }> = {
  Attention: { bg: "#FFFBEB", color: "#F59E0B" },
  Environment: { bg: "#EFF6FF", color: "#3B82F6" },
  Noise: { bg: "#F5F3FF", color: "#8B5CF6" },
  Lighting: { bg: "#FEFCE8", color: "#EAB308" },
  Behavior: { bg: "#FFF1F2", color: "#F43F5E" },
};

export default function AlertsPage() {
  return (
    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#1e293b" }}>Alerts & Notifications</h2>
          <p style={{ fontSize: "13px", color: "#94a3b8", marginTop: "2px" }}>Real-time monitoring of behavioral and environmental events</p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button style={{ display: "flex", alignItems: "center", gap: "6px", padding: "8px 14px", borderRadius: "10px", border: "1px solid #ECEEF4", background: "#fff", fontSize: "13px", color: "#64748b", cursor: "pointer" }}>
            <Filter style={{ width: "14px", height: "14px" }} /> Filter
          </button>
          <button style={{ display: "flex", alignItems: "center", gap: "6px", padding: "8px 14px", borderRadius: "10px", border: "1px solid #ECEEF4", background: "#fff", fontSize: "13px", color: "#64748b", cursor: "pointer" }}>
            Status: All <ChevronDown style={{ width: "14px", height: "14px" }} />
          </button>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {allAlerts.map((alert, i) => {
          const Icon = alert.icon;
          const pConfig = priorityConfig[alert.priority];
          const iColor = iconColors[alert.type];

          return (
            <div
              key={alert.id}
              className={`hover-lift animate-fade-in-up delay-${i + 1}`}
              style={{
                background: "#fff",
                borderRadius: "16px",
                padding: "20px",
                border: "1px solid #ECEEF4",
                borderLeft: `4px solid ${pConfig.border}`,
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between"
              }}
            >
              <div style={{ display: "flex", gap: "16px" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", background: iColor.bg, flexShrink: 0 }}>
                  <Icon style={{ width: "20px", height: "20px", color: iColor.color }} />
                </div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
                    <span style={{ fontSize: "11px", fontWeight: 600, padding: "2px 8px", borderRadius: "99px", background: pConfig.bg, color: pConfig.color, textTransform: "capitalize" }}>
                      {alert.priority} Priority
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "12px", color: "#94a3b8" }}>
                      <Clock style={{ width: "12px", height: "12px" }} /> {alert.time}
                    </span>
                    <span style={{ fontSize: "12px", color: "#94a3b8" }}>• {alert.location}</span>
                  </div>
                  <h3 style={{ fontSize: "15px", fontWeight: 600, color: "#1e293b", marginBottom: "4px" }}>{alert.title}</h3>
                  <p style={{ fontSize: "13px", color: "#64748b" }}>{alert.desc}</p>
                </div>
              </div>
              <div>
                {alert.status === "active" ? (
                  <button style={{ padding: "8px 16px", borderRadius: "8px", background: "#E1F5FE", border: "none", color: "#0277BD", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>
                    Review
                  </button>
                ) : (
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#16A34A", fontSize: "13px", fontWeight: 500 }}>
                    <CheckCircle2 style={{ width: "16px", height: "16px" }} /> Resolved
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
