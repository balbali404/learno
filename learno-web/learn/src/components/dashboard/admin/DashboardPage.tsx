'use client';

import { useEffect, useRef, useState } from "react";
import { adminApi } from "@/lib/api/admin";
import type { AdminDashboardResponse } from "@/lib/api/admin";
import { ApiError } from "@/lib/api/http";
import { useStoredAuth } from "@/hooks/useStoredAuth";
import { SummaryCards } from "./SummaryCards";
import { AnalyticsSection } from "./AnalyticsSection";
import { TeachersTable } from "./TeachersTable";
import { AlertsPanel } from "./AlertsPanel";
import { StudentSupport } from "./StudentSupport";
import { Sparkles } from "lucide-react";

const emptyData: AdminDashboardResponse = {
  greeting: {
    adminName: "Administrator",
    dateLabel: "",
    schoolName: "School",
    alertsCount: 0,
  },
  summary: {
    totalStudents: 0,
    activeClasses: 0,
    alertsToday: 0,
    teachersActive: 0,
    totalStudentsTrend: 0,
    activeClassesTrend: 0,
    alertsTrend: 0,
    teachersTrend: 0,
    avgEngagement: 0,
    avgAttention: 0,
  },
  analytics: {
    engagementTrend: [],
    environmentTrend: [],
    attentionByClass: [],
  },
  teachers: [],
  alerts: [],
  support: {
    needsAttention: [],
    behavioralPatterns: [],
    interventions: [],
  },
};

const DASHBOARD_REFRESH_MS = 5_000;

export function DashboardPage() {
  const { token } = useStoredAuth();
  const [data, setData] = useState(emptyData);
  const [error, setError] = useState<string | null>(null);
  const inFlightRef = useRef(false);

  useEffect(() => {
    if (!token) {
      return;
    }

    const load = async () => {
      if (inFlightRef.current) {
        return;
      }

      inFlightRef.current = true;
      try {
        const response = await adminApi.getDashboard();
        setData(response);
        setError(null);
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError("Failed to load admin dashboard data.");
        }
      } finally {
        inFlightRef.current = false;
      }
    };

    load().catch(() => null);

    const intervalId = window.setInterval(() => {
      load().catch(() => null);
    }, DASHBOARD_REFRESH_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [token]);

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
              Welcome back, {data.greeting.adminName} 👋
            </h2>
            <p className="text-slate-500 mt-1" style={{ fontSize: "13px" }}>
              {data.greeting.dateLabel || "Today"} · {data.greeting.alertsCount} new alerts require your attention.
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

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {/* Summary cards */}
      <SummaryCards summary={data.summary} />

      {/* Analytics */}
      <div>
        <h2 className="text-slate-700 mb-4" style={{ fontWeight: 600, fontSize: "0.95rem" }}>
          Analytics Overview
        </h2>
        <AnalyticsSection analytics={data.analytics} />
      </div>

      {/* Teachers + Alerts side by side */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2">
          <TeachersTable teachers={data.teachers} />
        </div>
        <div className="xl:col-span-1">
          <AlertsPanel alerts={data.alerts} />
        </div>
      </div>

      {/* Student Support */}
      <div>
        <h2 className="text-slate-700 mb-4" style={{ fontWeight: 600, fontSize: "0.95rem" }}>
          Student Support Insights
        </h2>
        <StudentSupport data={data.support} />
      </div>
    </div>
  );
}
