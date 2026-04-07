"use client";

import { Bell, Search, Sparkles } from "lucide-react";

import { HeroSection } from "./HeroSection";
import { StatsSection } from "./StatsSection";
import { LessonSummaries } from "./LessonSummaries";
import { ProgressOverview } from "./ProgressOverview";
import { FocusModeCard } from "./FocusModeCard";
import { SmartAttentionCard } from "./SmartAttentionCard";
import { LearningPath } from "./LearningPath";
import { MoodCheckIn } from "./MoodCheckIn";
import { XPLevelCard } from "./XPLevelCard";
import { DailyChallenge } from "./DailyChallenge";
import { LeaderboardWidget } from "./LeaderboardWidget";
import { AchievementShelf } from "./AchievementShelf";
import { FloatingActionButton } from "./FloatingActionButton";
import { QuickQuizCard } from "./QuickQuizCard";
import { useRealtimeDashboard } from "@/components/dashboard/shared/RealtimeDashboardProvider";
import { formatBadgeCount } from "@/lib/dashboard/format";
import { useStoredAuth } from "@/hooks/useStoredAuth";

export function DashboardMain() {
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
    <>
      <div className="flex flex-col gap-6 pb-24">

        {/* ── Top Bar ── */}
        <header className="flex items-center justify-between gap-4">
          <div className="flex-1 max-w-sm">
            <div className="flex items-center h-9 bg-white border border-gray-200 rounded-lg px-3 gap-2 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
              <Search className="w-4 h-4 text-gray-400 shrink-0" strokeWidth={2} />
              <input
                type="text"
                placeholder="Search lessons, subjects..."
                className="w-full bg-transparent border-none outline-none text-sm text-gray-700 placeholder:text-gray-400"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden lg:flex items-center gap-1.5 bg-blue-50 border border-blue-100 text-blue-600 text-xs font-medium px-3 py-1.5 rounded-lg">
              <Sparkles size={13} />
              {formatBadgeCount(studentStats.completedLessons)} completed lessons
            </div>

            <div className="hidden lg:flex items-center gap-1.5 bg-amber-50 border border-amber-100 text-amber-700 text-xs font-medium px-3 py-1.5 rounded-lg">
              <Bell size={13} />
              {formatBadgeCount(studentStats.unreadMessages)} unread messages
            </div>

            <button className="relative p-2 rounded-lg bg-white border border-gray-200 text-gray-400 hover:text-gray-600 hover:border-gray-300 transition-all">
              <Bell className="w-4 h-4" strokeWidth={2} />
              {studentStats.unreadMessages > 0 ? (
                <span className="absolute -top-1 -right-1 min-w-4 h-4 rounded-full bg-red-400 px-1 text-[10px] font-bold leading-4 text-white text-center border border-white">
                  {formatBadgeCount(studentStats.unreadMessages)}
                </span>
              ) : null}
            </button>

            <div className="flex items-center gap-2 bg-white border border-gray-200 pl-1.5 pr-3 py-1 rounded-lg cursor-pointer hover:border-gray-300 transition-all">
              <div className="w-7 h-7 rounded-md bg-blue-500 flex items-center justify-center">
                <span className="text-white font-semibold text-xs">{initials}</span>
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-semibold text-gray-800 leading-none">{user?.fullName ?? "Student"}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">Grade 10</p>
              </div>
            </div>
          </div>
        </header>

        {/* ── Mood Check-In ── */}
        <MoodCheckIn />

        {/* ── Hero ── */}
        <HeroSection />

        {/* ── Stats ── */}
        <StatsSection />

        {/* ── XP + Daily Challenge ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5">
            <XPLevelCard />
          </div>
          <div className="lg:col-span-7">
            <DailyChallenge />
          </div>
        </div>

        {/* ── Lessons + Sidebar ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 flex flex-col gap-5">
            <LessonSummaries />
            <LearningPath />
          </div>
          <div className="lg:col-span-4 flex flex-col gap-5">
            <QuickQuizCard />
            <FocusModeCard />
            <LeaderboardWidget />
            <SmartAttentionCard />
            <ProgressOverview />
          </div>
        </div>

        {/* ── Achievement Shelf ── */}
        <AchievementShelf />
      </div>

      {/* ── Floating Action Button ── */}
      <FloatingActionButton />
    </>
  );
}
