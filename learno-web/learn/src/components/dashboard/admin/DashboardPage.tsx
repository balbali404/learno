'use client';

import { SummaryCards } from "./SummaryCards";
import { AnalyticsSection } from "./AnalyticsSection";
import { TeachersTable } from "./TeachersTable";
import { AlertsPanel } from "./AlertsPanel";
import { StudentSupport } from "./StudentSupport";
import { Sparkles } from "lucide-react";

export function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Welcome banner — light & airy */}
      <div
        className="rounded-2xl px-6 py-5 flex items-center justify-between"
        style={{
          background: "linear-gradient(135deg, #EEF0FD 0%, #F7F8FF 60%, #F0F4FF 100%)",
          border: "1px solid #E0E3F8",
        }}
      >
        <div>
          <p className="text-slate-500" style={{ fontSize: "13px" }}>Good morning,</p>
          <h2 className="text-slate-800 mt-0.5" style={{ fontSize: "1.15rem", fontWeight: 700 }}>
            Welcome back, Sarah 👋
          </h2>
          <p className="text-slate-500 mt-1" style={{ fontSize: "13px" }}>
            Tuesday, March 31 · 5 new alerts require your attention.
          </p>
        </div>
        <div
          className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl"
          style={{ background: "rgba(129,212,250,0.12)", border: "1px solid rgba(129,212,250,0.25)" }}
        >
          <Sparkles style={{ width: "16px", height: "16px", color: "#0277BD" }} />
          <span style={{ fontSize: "13px", fontWeight: 600, color: "#0277BD" }}>
            AI Insights ready
          </span>
        </div>
      </div>

      {/* Summary cards */}
      <SummaryCards />

      {/* Analytics */}
      <div>
        <h2 className="text-slate-700 mb-4" style={{ fontWeight: 600, fontSize: "0.95rem" }}>
          Analytics Overview
        </h2>
        <AnalyticsSection />
      </div>

      {/* Teachers + Alerts side by side */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2">
          <TeachersTable />
        </div>
        <div className="xl:col-span-1">
          <AlertsPanel />
        </div>
      </div>

      {/* Student Support */}
      <div>
        <h2 className="text-slate-700 mb-4" style={{ fontWeight: 600, fontSize: "0.95rem" }}>
          Student Support Insights
        </h2>
        <StudentSupport />
      </div>
    </div>
  );
}
