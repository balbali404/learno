"use client";

import { SummaryCards } from "../dashboard/shared/SummaryCards";
import { AnalyticsSection } from "../dashboard/shared/AnalyticsSection";
import { TeachersTable } from "../dashboard/admin/TeachersTable";
import { AlertsPanel } from "../dashboard/shared/AlertsPanel";
import { StudentSupport } from "../dashboard/admin/StudentSupport";
import { Sparkles } from "lucide-react";

export function DashboardPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Welcome banner — animated fade in */}
      <div
        className="animate-fade-in-up delay-1"
        style={{
          borderRadius: "16px",
          padding: "24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "linear-gradient(105deg, #81D4FA 0%, #4FC3F7 50%, #29B6F6 100%)",
          border: "1px solid rgba(129, 212, 250, 0.3)",
          boxShadow: "0 8px 30px rgba(129, 212, 250, 0.2)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Decorative flair */}
        <div style={{ position: "absolute", top: "-20px", right: "-20px", width: "100px", height: "100px", background: "rgba(255,255,255,0.1)", borderRadius: "50%" }} />
        <div style={{ position: "relative", zIndex: 1 }}>
          <p style={{ fontSize: "12px", color: "rgba(255, 255, 255, 0.9)", fontWeight: 500, letterSpacing: "0.5px" }}>Good morning,</p>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#fff", marginTop: "4px", letterSpacing: "-0.5px" }}>
            Welcome back, Sarah 👋
          </h2>
          <p style={{ fontSize: "14px", color: "rgba(255, 255, 255, 0.85)", marginTop: "6px", fontWeight: 500 }}>
            Tuesday, March 31 · <span style={{ color: "#fff", fontWeight: 700 }}>5 new alerts</span> require your attention.
          </p>
        </div>
        <div
          className="animate-scale-in delay-4"
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "10px 20px",
            borderRadius: "14px",
            background: "#fff",
            boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
            border: "1px solid rgba(255,255,255,0.2)",
          }}
        >
          <Sparkles style={{ width: "18px", height: "18px", color: "#0277BD" }} />
          <span style={{ fontSize: "14px", fontWeight: 700, color: "#0277BD" }}>
            AI Insights ready
          </span>
        </div>
      </div>

      {/* Summary cards — staggered */}
      <div className="animate-fade-in-up delay-2">
        <SummaryCards />
      </div>

      {/* Analytics */}
      <div className="animate-fade-in-up delay-3">
        <h2 style={{ fontWeight: 600, fontSize: "0.95rem", color: "#334155", marginBottom: "16px" }}>
          Analytics Overview
        </h2>
        <AnalyticsSection />
      </div>

      {/* Teachers + Alerts side by side */}
      <div className="animate-fade-in-up delay-4" style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "20px" }}>
        <div>
          <TeachersTable />
        </div>
        <div>
          <AlertsPanel />
        </div>
      </div>

      {/* Student Support */}
      <div className="animate-fade-in-up delay-5">
        <h2 style={{ fontWeight: 600, fontSize: "0.95rem", color: "#334155", marginBottom: "16px" }}>
          Student Support Insights
        </h2>
        <StudentSupport />
      </div>
    </div>
  );
}