import { AlertTriangle, Wind, Sun, Thermometer, Clock, ChevronRight } from "lucide-react";

const alerts = [
  {
    id: 1,
    icon: Thermometer,
    iconBg: "#FEF3C7",
    iconColor: "#F59E0B",
    badge: { bg: "#FEF3C7", color: "#D97706", label: "Temperature" },
    title: "High temperature detected",
    desc: "Room 3B — Temperature at 26°C. Above comfort range.",
    time: "3 min ago",
    priority: "medium",
  },
  {
    id: 2,
    icon: Wind,
    iconBg: "#EFF6FF",
    iconColor: "#3B82F6",
    badge: { bg: "#EFF6FF", color: "#2563EB", label: "CO₂ Alert" },
    title: "High CO₂ levels",
    desc: "Room 12 — CO₂ at 620ppm. Consider ventilation.",
    time: "9 min ago",
    priority: "medium",
  },
  {
    id: 3,
    icon: Thermometer,
    iconBg: "#DBEAFE",
    iconColor: "#3B82F6",
    badge: { bg: "#DBEAFE", color: "#1D4ED8", label: "Temperature" },
    title: "Low temperature detected",
    desc: "Hallway B — Temperature at 17°C. Below comfort range.",
    time: "15 min ago",
    priority: "low",
  },
  {
    id: 4,
    icon: Sun,
    iconBg: "#FEFCE8",
    iconColor: "#EAB308",
    badge: { bg: "#FEFCE8", color: "#CA8A04", label: "Lighting" },
    title: "Insufficient lighting",
    desc: "Room 7A — Light below 60%. May affect student reading.",
    time: "22 min ago",
    priority: "low",
  },
  {
    id: 5,
    icon: AlertTriangle,
    iconBg: "#FFF1F2",
    iconColor: "#F43F5E",
    badge: { bg: "#FFF1F2", color: "#E11D48", label: "Urgent" },
    title: "Sustained disengagement",
    desc: "Class 5A — Engagement dropped below 50% for 20 min.",
    time: "28 min ago",
    priority: "high",
  },
];

const borderColors: Record<string, string> = {
  high: "#FCA5A5",
  medium: "#FCD34D",
  low: "#E2E8F0",
};

export function AlertsPanel() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden" style={{ border: "1px solid #ECEEF4" }}>
      {/* Header */}
      <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: "1px solid #ECEEF4" }}>
        <div>
          <h3 className="text-slate-700" style={{ fontWeight: 600, fontSize: "0.9rem" }}>
            Alerts & Insights
          </h3>
          <p className="text-slate-400 mt-0.5" style={{ fontSize: "12px" }}>Real-time classroom monitoring</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
          <span className="text-emerald-600" style={{ fontSize: "12px", fontWeight: 500 }}>Live</span>
          <button
            className="ml-1 flex items-center gap-0.5 cursor-pointer px-2 py-1 rounded-lg transition-colors"
            style={{ fontSize: "12px", color: "#0277BD" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "#01579B";
              e.currentTarget.style.background = "#E1F5FE";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "#0277BD";
              e.currentTarget.style.background = "transparent";
            }}
          >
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
              className="px-5 py-3.5 hover:bg-slate-50/50 transition-colors border-l-2"
              style={{ borderTop: "1px solid #F4F5F8", borderLeftColor: borderColors[alert.priority] }}
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{ background: alert.iconBg }}
                >
                  <Icon style={{ width: "15px", height: "15px", color: alert.iconColor }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span
                      className="rounded-full px-2 py-0.5"
                      style={{
                        fontSize: "11px",
                        fontWeight: 600,
                        background: alert.badge.bg,
                        color: alert.badge.color,
                      }}
                    >
                      {alert.badge.label}
                    </span>
                    <span className="text-slate-400 flex items-center gap-1" style={{ fontSize: "11px" }}>
                      <Clock style={{ width: "10px", height: "10px" }} />
                      {alert.time}
                    </span>
                  </div>
                  <p className="text-slate-700" style={{ fontSize: "13px", fontWeight: 600 }}>{alert.title}</p>
                  <p className="text-slate-400 mt-0.5" style={{ fontSize: "12px", lineHeight: 1.5 }}>{alert.desc}</p>
                </div>
                <button
                  className="transition-colors cursor-pointer whitespace-nowrap px-2 py-1 rounded-lg"
                  style={{ fontSize: "12px", fontWeight: 600, color: "#0277BD" }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = "#01579B";
                    e.currentTarget.style.background = "#E1F5FE";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = "#0277BD";
                    e.currentTarget.style.background = "transparent";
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