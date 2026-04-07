"use client";

import { useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, BookOpen, Brain, Trophy, LogOut } from "lucide-react";
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
} from "recharts";
import { useRealtimeDashboard } from "@/components/dashboard/shared/RealtimeDashboardProvider";
import { authApi } from "@/lib/api";
import { useStoredAuth } from "@/hooks/useStoredAuth";
import { formatBadgeCount } from "@/lib/dashboard/format";
import { useStudentDashboardContext } from "./StudentContext";

interface StudentNavItem {
  icon: typeof Home;
  label: string;
  href: string;
  desc: string;
  exact?: boolean;
  badge?: string;
}

const streakDays = ["M", "T", "W", "T", "F", "S", "S"];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useStoredAuth();
  const { studentStats } = useRealtimeDashboard();
  const { xp, allProgress } = useStudentDashboardContext();

  const currentStreak = xp.currentStreak ?? 0;
  const lessonsDoneToday = xp.dailyLessonsDone ?? 0;

  const radarData = useMemo(() => {
    const grouped = new Map<string, number[]>();
    allProgress.forEach((item) => {
      const subject = item.lesson?.subject?.name ?? "General";
      const values = grouped.get(subject) ?? [];
      values.push(item.progressPercent ?? 0);
      grouped.set(subject, values);
    });

    const rows = Array.from(grouped.entries()).map(([subject, values]) => ({
      subject: subject.length > 8 ? subject.slice(0, 8) : subject,
      A: Math.max(
        10,
        Math.round(values.reduce((sum, value) => sum + value, 0) / values.length),
      ),
    }));

    if (rows.length > 0) {
      return rows.slice(0, 5);
    }

    return [
      { subject: "General", A: 25 },
      { subject: "Focus", A: 20 },
      { subject: "XP", A: 30 },
    ];
  }, [allProgress]);

  const goals = [
    { label: "Complete 1 lesson", done: lessonsDoneToday >= 1 },
    { label: "Keep streak active", done: currentStreak >= 1 },
    { label: "Reach next level", done: (xp.xpToNextLevel ?? 1) === 0 },
  ];
  const goalsDone = goals.filter((goal) => goal.done).length;

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore logout API errors and clear local auth anyway
    }

    router.push("/login");
  };

  const initials = (() => {
    const fullName = user?.fullName ?? "Student";
    const parts = fullName.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "ST";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  })();

  const navItems: StudentNavItem[] = [
    {
      icon: Home,
      label: "Home",
      href: "/student",
      desc: "Dashboard overview",
      exact: true,
      badge:
        studentStats.unreadMessages > 0
          ? formatBadgeCount(studentStats.unreadMessages)
          : undefined,
    },
    {
      icon: BookOpen,
      label: "My Lessons",
      href: "/student/lessons",
      desc: "Your learning path",
      badge:
        studentStats.lessonCount > 0
          ? formatBadgeCount(studentStats.lessonCount, 999)
          : undefined,
    },
    {
      icon: Trophy,
      label: "Quizzes",
      href: "/student/quizzes",
      desc: "Test your knowledge",
      badge:
        studentStats.quizzesCount > 0
          ? formatBadgeCount(studentStats.quizzesCount, 999)
          : undefined,
    },
    {
      icon: Brain,
      label: "Focus Mode",
      href: "/student/focus",
      desc: "Deep work timer",
      badge: currentStreak > 0 ? `${currentStreak}d` : undefined,
    },
  ];

  return (
    <aside className="w-60 bg-white border-r border-gray-200 flex flex-col h-full shrink-0 overflow-y-auto">
      {/* Logo */}
      <div className="px-5 py-5 flex items-center gap-2.5 border-b border-gray-100">
        <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
          <Brain size={16} strokeWidth={2.5} className="text-white" />
        </div>
        <div>
          <span className="text-gray-900 font-bold tracking-tight">Learno</span>
          <div className="text-[10px] text-gray-400 tracking-wide uppercase">Study Smart</div>
        </div>
      </div>

      {/* User greeting */}
      <div className="px-4 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full shrink-0 bg-blue-500 text-white flex items-center justify-center text-xs font-bold">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 leading-none truncate">{user?.fullName ?? "Student"}</p>
            <p className="text-xs text-gray-400 mt-0.5">{user?.email ?? "student@learno.local"}</p>
          </div>
          <div className="ml-auto text-right shrink-0">
            <p className="text-xs font-semibold text-orange-500">🔥 {formatBadgeCount(currentStreak, 999)}</p>
            <p className="text-[10px] text-gray-400">streak</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="px-3 py-3 space-y-0.5">
        {navItems.map((item) => {
          const isActive =
            item.exact ? pathname === item.href : pathname.startsWith(item.href);

          return (
            <Link key={item.label} href={item.href}>
              <div
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors cursor-pointer ${
                  isActive
                    ? "bg-blue-50 text-blue-600"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <item.icon
                  size={16}
                  strokeWidth={2}
                  className={isActive ? "text-blue-600" : "text-gray-400"}
                />
                <div>
                  <p className={`text-sm font-medium leading-none ${isActive ? "text-blue-700" : "text-gray-700"}`}>
                    {item.label}
                  </p>
                  <p className="text-[11px] text-gray-400 mt-0.5">{item.desc}</p>
                </div>
                {item.badge ? (
                  <span className="ml-auto inline-flex min-w-5 h-5 items-center justify-center rounded-full bg-blue-500 px-1.5 text-[10px] font-semibold text-white">
                    {item.badge}
                  </span>
                ) : null}
                {isActive && !item.badge && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-500" />
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="mx-4 h-px bg-gray-100 my-1" />

      {/* Today's Goal */}
      <div className="px-4 py-3">
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2.5">
          Today's Goal
        </p>
        <div className="space-y-2.5">
          {goals.map((g, i) => (
            <div key={i} className={`flex items-center gap-2.5 text-xs ${g.done ? "text-gray-400 line-through" : "text-gray-600"}`}>
              <div
                className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                  g.done ? "bg-green-500 border-green-500" : "border-gray-300"
                }`}
              >
                {g.done && <span className="text-white text-[8px]">✓</span>}
              </div>
              <span className="leading-snug">{g.label}</span>
            </div>
          ))}
        </div>
          <div className="mt-3">
            <div className="flex justify-between text-[10px] text-gray-400 mb-1.5">
              <span>Daily progress</span>
              <span className="font-semibold text-gray-600">{goalsDone} / {goals.length}</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full"
                style={{ width: `${Math.round((goalsDone / goals.length) * 100)}%` }}
              />
            </div>
          </div>
        </div>

      <div className="mx-4 h-px bg-gray-100 my-1" />

      {/* Subject Mastery Radar */}
      <div className="px-4 py-3">
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
          Subject Mastery
        </p>
        <div className="h-36 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData} outerRadius={48}>
              <PolarGrid stroke="#e5e7eb" strokeWidth={1} />
              <PolarAngleAxis
                dataKey="subject"
                tick={{ fontSize: 9, fontWeight: 600, fill: "#9ca3af" }}
              />
              <Radar
                dataKey="A"
                stroke="#3b82f6"
                strokeWidth={2}
                fill="#3b82f6"
                fillOpacity={0.12}
                dot={{ r: 2.5, fill: "#3b82f6", stroke: "#fff", strokeWidth: 1.5 }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mx-4 h-px bg-gray-100 my-1" />

      {/* Streak tracker */}
      <div className="px-4 py-4">
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-base">🔥</span>
            <div>
              <p className="text-sm font-semibold text-gray-800">{currentStreak}-day streak!</p>
              <p className="text-xs text-gray-400">Keep it up 🚀</p>
            </div>
          </div>
          <div className="flex gap-1">
            {streakDays.map((day, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className={`w-full h-1.5 rounded-full ${
                    i < Math.min(currentStreak, streakDays.length) ? "bg-orange-400" : "bg-gray-200"
                  }`}
                />
                <span className={`text-[9px] font-medium ${i < Math.min(currentStreak, streakDays.length) ? "text-orange-500" : "text-gray-300"}`}>
                  {day}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 pb-4 pt-1 border-t border-gray-100">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <LogOut size={15} />
          Logout
        </button>
      </div>
    </aside>
  );
}
