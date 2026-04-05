'use client';

import { useState } from "react";
import { AlertTriangle, Wind, Sun, Thermometer, Clock, CheckCircle, RefreshCw } from "lucide-react";

const allAlerts = [
  { id: 1, icon: AlertTriangle, iconBg: "#FFF1F2", iconColor: "#F43F5E", badge: { bg: "#FFF1F2", color: "#E11D48", label: "Urgent" }, title: "Sustained disengagement", desc: "Class 5A — English. Engagement dropped below 50% for 20 min.", time: "28 min ago", priority: "high", status: "open", room: "Room 5A" },
  { id: 2, icon: Thermometer, iconBg: "#FEF3C7", iconColor: "#F59E0B", badge: { bg: "#FEF3C7", color: "#D97706", label: "Temperature" }, title: "High temperature detected", desc: "Room 3B — Temperature at 26°C. Above comfort range.", time: "3 min ago", priority: "medium", status: "open", room: "Room 3B" },
  { id: 3, icon: Wind, iconBg: "#EFF6FF", iconColor: "#3B82F6", badge: { bg: "#EFF6FF", color: "#2563EB", label: "CO₂ Alert" }, title: "High CO₂ levels", desc: "Room 12 — CO₂ at 620ppm. Consider ventilation.", time: "9 min ago", priority: "medium", status: "open", room: "Room 12" },
  { id: 4, icon: Thermometer, iconBg: "#DBEAFE", iconColor: "#3B82F6", badge: { bg: "#DBEAFE", color: "#1D4ED8", label: "Temperature" }, title: "Low temperature detected", desc: "Hallway B — Temperature at 17°C. Below comfort range.", time: "15 min ago", priority: "low", status: "open", room: "Hallway B" },
  { id: 5, icon: Sun, iconBg: "#FEFCE8", iconColor: "#EAB308", badge: { bg: "#FEFCE8", color: "#CA8A04", label: "Lighting" }, title: "Insufficient lighting", desc: "Room 7A — Light below 60%. May affect student reading.", time: "22 min ago", priority: "low", status: "open", room: "Room 7A" },
  { id: 6, icon: Thermometer, iconBg: "#FEF3C7", iconColor: "#F59E0B", badge: { bg: "#FEF3C7", color: "#D97706", label: "Temperature" }, title: "Temperature normalized — Room 2C", desc: "HVAC adjusted. Temperature stabilized at 21°C.", time: "1 hr ago", priority: "medium", status: "resolved", room: "Room 2C" },
  { id: 7, icon: Wind, iconBg: "#EFF6FF", iconColor: "#3B82F6", badge: { bg: "#EFF6FF", color: "#2563EB", label: "CO₂ Alert" }, title: "CO₂ normalized — Room 8", desc: "Ventilation resolved the issue. CO₂ back to 430ppm.", time: "2 hrs ago", priority: "low", status: "resolved", room: "Room 8" },
  { id: 8, icon: Thermometer, iconBg: "#DBEAFE", iconColor: "#3B82F6", badge: { bg: "#DBEAFE", color: "#1D4ED8", label: "Temperature" }, title: "Temperature controlled — Gymnasium", desc: "Heating system adjusted. Temperature back to 20°C.", time: "3 hrs ago", priority: "low", status: "resolved", room: "Gymnasium" },
];

const priorityBorderColor: Record<string, string> = {
  high: "#FCA5A5",
  medium: "#FCD34D",
  low: "#E2E8F0",
};

const tabs = ["All", "Open", "Resolved"];
const filters = ["All Priority", "Urgent", "Medium", "Low"];

export function AlertsPage() {
  const [activeTab, setActiveTab] = useState("All");
  const [activeFilter, setActiveFilter] = useState("All Priority");
  const [resolvedIds, setResolvedIds] = useState<number[]>([]);

  const resolve = (id: number) => setResolvedIds((prev) => [...prev, id]);

  const filtered = allAlerts.filter((a) => {
    const isResolved = resolvedIds.includes(a.id) || a.status === "resolved";
    const matchTab =
      activeTab === "All" ||
      (activeTab === "Open" && !isResolved) ||
      (activeTab === "Resolved" && isResolved);
    const matchPriority =
      activeFilter === "All Priority" ||
      (activeFilter === "Urgent" && a.priority === "high") ||
      (activeFilter === "Medium" && a.priority === "medium") ||
      (activeFilter === "Low" && a.priority === "low");
    return matchTab && matchPriority;
  });

  const openCount = allAlerts.filter((a) => !resolvedIds.includes(a.id) && a.status !== "resolved").length;

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Alerts", value: allAlerts.length.toString(), sub: "All time today", color: "#6366F1", bg: "#EEF0FD" },
          { label: "Open", value: openCount.toString(), sub: "Require action", color: "#F43F5E", bg: "#FFF1F2" },
          { label: "Resolved", value: (allAlerts.length - openCount).toString(), sub: "Handled today", color: "#16A34A", bg: "#F0FDF4" },
          { label: "Avg. Response", value: "8 min", sub: "Resolution time", color: "#F59E0B", bg: "#FFFBEB" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl p-5" style={{ border: "1px solid #ECEEF4" }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: s.bg }}>
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
            </div>
            <p className="text-slate-800" style={{ fontSize: "1.5rem", fontWeight: 700, lineHeight: 1 }}>{s.value}</p>
            <p className="text-slate-600 mt-1" style={{ fontSize: "13px", fontWeight: 500 }}>{s.label}</p>
            <p className="text-slate-400 mt-0.5" style={{ fontSize: "12px" }}>{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Alert list */}
      <div className="bg-white rounded-2xl overflow-hidden" style={{ border: "1px solid #ECEEF4" }}>
        {/* Toolbar */}
        <div className="px-6 py-4 flex items-center justify-between flex-wrap gap-3" style={{ borderBottom: "1px solid #ECEEF4" }}>
          <div className="flex items-center gap-1">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="px-4 py-1.5 rounded-xl transition-all cursor-pointer"
                style={{
                  fontSize: "13px",
                  fontWeight: activeTab === tab ? 600 : 500,
                  background: activeTab === tab ? "#EEF0FD" : "transparent",
                  color: activeTab === tab ? "#6366F1" : "#64748B",
                }}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 p-1 rounded-xl" style={{ background: "#F4F5F8" }}>
              {filters.map((f) => (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className="px-3 py-1 rounded-lg transition-all cursor-pointer"
                  style={{
                    fontSize: "12px",
                    fontWeight: activeFilter === f ? 600 : 500,
                    background: activeFilter === f ? "#fff" : "transparent",
                    color: activeFilter === f ? "#1E293B" : "#94A3B8",
                    boxShadow: activeFilter === f ? "0 1px 4px rgba(0,0,0,0.06)" : "none",
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
            <button className="flex items-center gap-1.5 text-slate-400 hover:text-slate-600 cursor-pointer px-3 py-1.5 rounded-lg hover:bg-slate-50" style={{ fontSize: "12px" }}>
              <RefreshCw style={{ width: "13px", height: "13px" }} />
              Refresh
            </button>
          </div>
        </div>

        {/* Alerts */}
        <div>
          {filtered.length === 0 && (
            <div className="py-16 text-center">
              <CheckCircle className="mx-auto mb-3 text-slate-300" style={{ width: "32px", height: "32px" }} />
              <p className="text-slate-400" style={{ fontSize: "14px" }}>No alerts in this category</p>
            </div>
          )}
          {filtered.map((alert) => {
            const Icon = alert.icon;
            const isResolved = resolvedIds.includes(alert.id) || alert.status === "resolved";
            return (
              <div
                key={alert.id}
                className="px-6 py-4 hover:bg-slate-50/40 transition-colors border-l-2 flex items-start gap-4"
                style={{ borderTop: "1px solid #F4F5F8", borderLeftColor: isResolved ? "#E2E8F0" : priorityBorderColor[alert.priority], opacity: isResolved ? 0.6 : 1 }}
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{ background: isResolved ? "#F8FAFC" : alert.iconBg }}
                >
                  <Icon style={{ width: "16px", height: "16px", color: isResolved ? "#94A3B8" : alert.iconColor }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="rounded-full px-2 py-0.5" style={{ fontSize: "11px", fontWeight: 600, background: alert.badge.bg, color: alert.badge.color }}>
                      {alert.badge.label}
                    </span>
                    <span className="text-slate-300" style={{ fontSize: "12px" }}>·</span>
                    <span className="text-slate-400" style={{ fontSize: "12px" }}>{alert.room}</span>
                    <span className="text-slate-300" style={{ fontSize: "12px" }}>·</span>
                    <span className="text-slate-400 flex items-center gap-1" style={{ fontSize: "12px" }}>
                      <Clock style={{ width: "11px", height: "11px" }} />
                      {alert.time}
                    </span>
                    {isResolved && (
                      <span className="rounded-full px-2 py-0.5" style={{ fontSize: "11px", fontWeight: 600, background: "#F0FDF4", color: "#16A34A" }}>
                        Resolved
                      </span>
                    )}
                  </div>
                  <p className="text-slate-700" style={{ fontSize: "13.5px", fontWeight: 600 }}>{alert.title}</p>
                  <p className="text-slate-400 mt-0.5" style={{ fontSize: "12.5px", lineHeight: 1.5 }}>{alert.desc}</p>
                </div>
                {!isResolved && (
                  <button
                    onClick={() => resolve(alert.id)}
                    className="flex items-center gap-1.5 cursor-pointer px-3 py-1.5 rounded-lg transition-colors flex-shrink-0"
                    style={{ fontSize: "12.5px", fontWeight: 600, color: "#0277BD" }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = "#01579B";
                      e.currentTarget.style.background = "#E1F5FE";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = "#0277BD";
                      e.currentTarget.style.background = "transparent";
                    }}
                  >
                    <CheckCircle style={{ width: "14px", height: "14px" }} />
                    Resolve
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
