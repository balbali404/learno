import { Users, BookOpen, AlertTriangle, GraduationCap, TrendingUp, TrendingDown } from "lucide-react";

const cards = [
  {
    label: "Total Students",
    value: "1,248",
    trend: "+3.2%",
    trendUp: true,
    trendText: "from last month",
    icon: Users,
    iconBg: "#EEF0FD",
    iconColor: "#6366F1",
    accentColor: "#6366F1",
  },
  {
    label: "Active Classes",
    value: "42",
    trend: "+2",
    trendUp: true,
    trendText: "new this week",
    icon: BookOpen,
    iconBg: "#F0FDF9",
    iconColor: "#14B8A6",
    accentColor: "#14B8A6",
  },
  {
    label: "Alerts Today",
    value: "18",
    trend: "-5",
    trendUp: false,
    trendText: "from yesterday",
    icon: AlertTriangle,
    iconBg: "#FFFBEB",
    iconColor: "#F59E0B",
    accentColor: "#F59E0B",
  },
  {
    label: "Teachers Active",
    value: "67",
    trend: "+1",
    trendUp: true,
    trendText: "from last week",
    icon: GraduationCap,
    iconBg: "#F5F3FF",
    iconColor: "#8B5CF6",
    accentColor: "#8B5CF6",
  },
];

export function SummaryCards() {
  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="bg-white rounded-2xl p-5 hover:shadow-sm transition-shadow duration-200"
            style={{ border: "1px solid #ECEEF4" }}
          >
            <div className="flex items-start justify-between mb-4">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: card.iconBg }}
              >
                <Icon style={{ width: "18px", height: "18px", color: card.iconColor }} />
              </div>
              <div
                className="flex items-center gap-1 rounded-full px-2 py-1"
                style={{
                  fontSize: "11px",
                  fontWeight: 600,
                  background: card.trendUp ? "#F0FDF4" : "#FFF1F2",
                  color: card.trendUp ? "#16A34A" : "#E11D48",
                }}
              >
                {card.trendUp ? (
                  <TrendingUp style={{ width: "11px", height: "11px" }} />
                ) : (
                  <TrendingDown style={{ width: "11px", height: "11px" }} />
                )}
                {card.trend}
              </div>
            </div>

            <div>
              <p className="text-slate-800 mb-0.5" style={{ fontSize: "1.65rem", fontWeight: 700, lineHeight: 1.1 }}>
                {card.value}
              </p>
              <p className="text-slate-600" style={{ fontSize: "13px", fontWeight: 500 }}>
                {card.label}
              </p>
              <p className="text-slate-400 mt-0.5" style={{ fontSize: "12px" }}>{card.trendText}</p>
            </div>

            {/* Bottom accent line */}
            <div
              className="mt-4 h-0.5 rounded-full opacity-40"
              style={{ background: card.accentColor }}
            />
          </div>
        );
      })}
    </div>
  );
}
