"use client";

import { Users, BookOpen, AlertTriangle, GraduationCap, TrendingUp, TrendingDown, Loader2 } from "lucide-react";
import { useAdminStats } from "@/hooks/useAdminData";

export function SummaryCards() {
  const { stats, isLoading, error } = useAdminStats();

  if (isLoading) {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" }}>
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="animate-pulse"
            style={{
              background: "#fff",
              borderRadius: "16px",
              padding: "20px",
              border: "1px solid #ECEEF4",
              height: "160px",
            }}
          >
            <div className="flex items-center justify-center h-full">
              <Loader2 className="w-6 h-6 animate-spin text-slate-300" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" }}>
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            style={{
              background: "#fff",
              borderRadius: "16px",
              padding: "20px",
              border: "1px solid #FEE2E2",
            }}
          >
            <p className="text-sm text-red-500">Failed to load</p>
          </div>
        ))}
      </div>
    );
  }

  const cards = [
    {
      label: "Total Students",
      value: stats.totalStudents.toLocaleString(),
      trend: "+3.2%",
      trendUp: true,
      trendText: "from last month",
      icon: Users,
      iconBg: "#E1F5FE",
      iconColor: "#81D4FA",
      accentColor: "#81D4FA",
    },
    {
      label: "Active Classes",
      value: stats.activeClasses.toString(),
      trend: "+2",
      trendUp: true,
      trendText: "new this week",
      icon: BookOpen,
      iconBg: "#F0FDF9",
      iconColor: "#14B8A6",
      accentColor: "#14B8A6",
    },
    {
      label: "Pending Enrollments",
      value: stats.pendingEnrollments.toString(),
      trend: stats.pendingEnrollments > 0 ? "Action needed" : "All clear",
      trendUp: stats.pendingEnrollments === 0,
      trendText: "awaiting review",
      icon: AlertTriangle,
      iconBg: "#FFFBEB",
      iconColor: "#F59E0B",
      accentColor: "#F59E0B",
    },
    {
      label: "Teachers Active",
      value: stats.totalTeachers.toString(),
      trend: "+1",
      trendUp: true,
      trendText: "from last week",
      icon: GraduationCap,
      iconBg: "#F0FDF4",
      iconColor: "#22C55E",
      accentColor: "#22C55E",
    },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" }}>
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`hover-lift animate-scale-in delay-${idx + 1}`}
            style={{
              background: "#fff",
              borderRadius: "16px",
              padding: "20px",
              border: "1px solid #ECEEF4",
            }}
          >
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "16px" }}>
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: card.iconBg,
                }}
              >
                <Icon style={{ width: "18px", height: "18px", color: card.iconColor }} />
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  borderRadius: "9999px",
                  padding: "4px 8px",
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
              <p style={{ fontSize: "1.65rem", fontWeight: 700, lineHeight: 1.1, color: "#1e293b", marginBottom: "2px" }}>
                {card.value}
              </p>
              <p style={{ fontSize: "13px", fontWeight: 500, color: "#475569" }}>
                {card.label}
              </p>
              <p style={{ fontSize: "12px", color: "#94a3b8", marginTop: "2px" }}>{card.trendText}</p>
            </div>

            {/* Bottom accent line */}
            <div
              style={{
                marginTop: "16px",
                height: "2px",
                borderRadius: "9999px",
                opacity: 0.4,
                background: card.accentColor,
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
