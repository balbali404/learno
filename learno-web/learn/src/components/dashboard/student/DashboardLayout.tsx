"use client";

import Link from "next/link";
import { Sidebar } from "./Sidebar";
import { Toaster } from "sonner";
import { useRealtimeDashboard } from "@/components/dashboard/shared/RealtimeDashboardProvider";
import { NotificationBell } from "@/components/dashboard/shared/NotificationBell";
import { useStoredAuth } from "@/hooks/useStoredAuth";
import { formatBadgeCount } from "@/lib/dashboard/format";
import { StudentDashboardProvider } from "./StudentContext";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { studentStats } = useRealtimeDashboard();
  const { user } = useStoredAuth();

  const initials = (() => {
    const fullName = user?.fullName ?? "Student";
    const parts = fullName.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "ST";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  })();

  return (
    <StudentDashboardProvider>
      <div
        className="flex h-screen bg-gray-50 text-gray-900 overflow-hidden"
        style={{ fontFamily: "'Inter', sans-serif" }}
      >
        {/* Sidebar */}
        <div className="hidden md:block">
          <Sidebar />
        </div>

        {/* Main content */}
        <main className="flex-1 h-full overflow-y-auto overflow-x-hidden">
          <div className="border-b border-gray-200 bg-white/95 backdrop-blur px-6 py-2 md:px-8">
            <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto">
              <Link
                href="/student/lessons"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                Lessons
                <span className="inline-flex min-w-5 h-5 items-center justify-center rounded-full bg-blue-500 px-1.5 text-[11px] font-bold text-white">
                  {formatBadgeCount(studentStats.lessonCount, 999)}
                </span>
              </Link>

              <Link
                href="/student/quizzes"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                Quizzes
                <span className="inline-flex min-w-5 h-5 items-center justify-center rounded-full bg-violet-500 px-1.5 text-[11px] font-bold text-white">
                  {formatBadgeCount(studentStats.quizzesCount, 999)}
                </span>
              </Link>

              <Link
                href="/student/focus"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                Focus
                <span className="inline-flex min-w-5 h-5 items-center justify-center rounded-full bg-blue-500 px-1.5 text-[11px] font-bold text-white">
                  {formatBadgeCount(studentStats.streakDays, 999)}
                </span>
              </Link>

              <Link
                href="/student/settings"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                Settings
              </Link>

              <span className="inline-flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                Achievements {formatBadgeCount(studentStats.achievementsCount, 999)}
              </span>

              <span className="inline-flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                Streak {formatBadgeCount(studentStats.streakDays, 999)} days
              </span>

              <div className="ml-auto flex items-center gap-2">
                <NotificationBell />
                <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
                  <div className="w-8 h-8 rounded-full bg-[#54C3EF] flex items-center justify-center text-white text-xs font-bold">
                    {initials}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-7xl mx-auto p-6 md:p-8">
            {children}
          </div>
        </main>

        <Toaster
          richColors
          position="top-right"
          toastOptions={{
            style: {
              borderRadius: "0.75rem",
              fontFamily: "Inter, sans-serif",
              fontWeight: 600,
            },
          }}
        />
      </div>
    </StudentDashboardProvider>
  );
}
