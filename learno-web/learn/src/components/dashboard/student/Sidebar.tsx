"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Settings,
  Star,
  TrendingUp,
  Zap,
} from "lucide-react";
import { authApi } from "@/lib/api";
import { useStudentDashboardContext } from "./StudentContext";

const streakDays = ["M", "T", "W", "T", "F", "S", "S"];

const navItems = [
  { href: "/student", icon: LayoutDashboard, label: "Dashboard", exact: true },
  { href: "/student/lessons", icon: BookOpen, label: "My Lessons", exact: false },
  { href: "/student/progress", icon: TrendingUp, label: "Progress", exact: false },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { xp } = useStudentDashboardContext();

  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--student-sidebar-width",
      collapsed ? "70px" : "240px",
    );

    return () => {
      document.documentElement.style.removeProperty("--student-sidebar-width");
    };
  }, [collapsed]);

  const currentStreak = Math.max(0, xp.currentStreak ?? 0);
  const currentLevel = Math.max(1, xp.currentLevel ?? 1);
  const currentXP = Math.max(0, xp.totalXP ?? 0);
  const nextLevelXP = currentXP + Math.max(0, xp.xpToNextLevel ?? 120);

  const xpProgress = useMemo(() => {
    if (nextLevelXP <= 0) {
      return 0;
    }

    return Math.max(0, Math.min(100, Math.round((currentXP / nextLevelXP) * 100)));
  }, [currentXP, nextLevelXP]);

  const isActive = (href: string, exact: boolean) => {
    if (exact) {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore API error and continue logout navigation
    }

    router.push("/login");
  };

  return (
    <aside
      className="fixed left-0 top-0 z-30 hidden h-screen shrink-0 flex-col transition-all duration-300 md:flex"
      style={{
        width: collapsed ? 70 : 240,
        background: "linear-gradient(180deg, #EAF4FB 0%, #D6EAF8 100%)",
        borderRight: "1px solid #C2DFF5",
      }}
    >
      <button
        type="button"
        onClick={() => setCollapsed((value) => !value)}
        className="absolute -right-3 top-6 z-10 flex h-6 w-6 items-center justify-center rounded-full shadow-md transition-all"
        style={{ background: "#FFFFFF", border: "1px solid #C2DFF5", color: "#51B8B8" }}
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>

      <div className="flex items-center gap-3 px-4 py-5" style={{ borderBottom: "1px solid #C2DFF5" }}>
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
          style={{ background: "linear-gradient(135deg, #51B8B8, #A7C7E7)" }}
        >
          <Star size={18} fill="white" color="white" />
        </div>

        {!collapsed ? (
          <span className="text-lg font-bold tracking-tight" style={{ color: "#2F3A4A" }}>
            Learno
          </span>
        ) : null}
      </div>

      <nav className="mt-2 flex flex-1 flex-col gap-1 p-3">
        {navItems.map(({ href, icon: Icon, label, exact }) => {
          const active = isActive(href, exact);

          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200 ${
                active ? "shadow-sm" : "hover:opacity-80"
              }`}
              style={{
                background: active ? "#FFFFFF" : "transparent",
                color: active ? "#51B8B8" : "#2F3A4A",
                fontWeight: active ? 600 : 400,
              }}
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed ? <span className="text-sm">{label}</span> : null}
            </Link>
          );
        })}
      </nav>

      {!collapsed ? (
        <div className="px-3 pb-3">
          <div
            className="rounded-xl p-4"
            style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
          >
            <div className="mb-3 flex items-center gap-2">
              <span className="text-base">🔥</span>
              <div>
                <p className="text-sm font-semibold" style={{ color: "#2F3A4A" }}>
                  {currentStreak}-day streak!
                </p>
                <p className="text-xs" style={{ color: "#51B8B8" }}>
                  Keep it up 🚀
                </p>
              </div>
            </div>

            <div className="flex gap-1">
              {streakDays.map((day, index) => (
                <div key={day + index} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className="h-1.5 w-full rounded-full"
                    style={{ background: index < currentStreak ? "#51B8B8" : "#D6EAF8" }}
                  />
                  <span
                    className="text-[9px] font-medium"
                    style={{ color: index < currentStreak ? "#51B8B8" : "#C2DFF5" }}
                  >
                    {day}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            className="mt-2 rounded-xl p-4"
            style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
          >
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Zap size={14} style={{ color: "#51B8B8" }} />
                <span className="text-xs font-semibold" style={{ color: "#2F3A4A" }}>
                  Level {currentLevel}
                </span>
              </div>
              <span className="text-xs" style={{ color: "#51B8B8" }}>
                {currentXP} / {nextLevelXP} XP
              </span>
            </div>

            <div className="h-2 w-full rounded-full" style={{ background: "#D6EAF8" }}>
              <div
                className="h-2 rounded-full transition-all"
                style={{
                  width: `${xpProgress}%`,
                  background: "linear-gradient(90deg, #51B8B8, #A7C7E7)",
                }}
              />
            </div>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-1 p-3" style={{ borderTop: "1px solid #C2DFF5" }}>
        <Link
          href="/student/settings"
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 transition-opacity ${
            pathname.startsWith("/student/settings") ? "shadow-sm" : "hover:opacity-80"
          }`}
          style={{
            background: pathname.startsWith("/student/settings") ? "#FFFFFF" : "transparent",
            color: pathname.startsWith("/student/settings") ? "#51B8B8" : "#2F3A4A",
            fontWeight: pathname.startsWith("/student/settings") ? 600 : 400,
          }}
        >
          <Settings size={18} className="shrink-0" />
          {!collapsed ? <span className="text-sm">Settings</span> : null}
        </Link>

        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-opacity hover:opacity-70"
          style={{ color: "#000000" }}
        >
          <LogOut size={18} className="shrink-0" />
          {!collapsed ? <span className="text-sm text-[#010d0d]">Log out</span> : null}
        </button>
      </div>
    </aside>
  );
}
