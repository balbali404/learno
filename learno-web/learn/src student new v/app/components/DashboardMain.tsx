import { Bell, Search, Sparkles } from "lucide-react";

import { HeroSection } from "./HeroSection";
import { StatsSection } from "./StatsSection";
import { LessonSummaries } from "./LessonSummaries";
import { FocusModeCard } from "./FocusModeCard";
import { LearningPath } from "./LearningPath";
import { MoodCheckIn } from "./MoodCheckIn";
import { XPLevelCard } from "./XPLevelCard";
import { DailyChallenge } from "./DailyChallenge";
import { FloatingActionButton } from "./FloatingActionButton";

export function DashboardMain() {
  return (
    <>
      <div className="flex flex-col gap-6 pb-24">

        {/* ── Top Bar ── */}
        <header className="flex items-center justify-between gap-4">
          <div className="flex-1 max-w-sm">
            <div
              className="flex items-center h-9 rounded-lg px-3 gap-2 transition-all"
              style={{ background: "#ffffff", border: "1px solid #D6EAF8" }}
            >
              <Search className="w-4 h-4 shrink-0" strokeWidth={2} style={{ color: "#A7C7E7" }} />
              <input
                type="text"
                placeholder="Search lessons, subjects..."
                className="w-full bg-transparent border-none outline-none text-sm placeholder:text-gray-400"
                style={{ color: "#2F3A4A" }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className="hidden lg:flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg"
              style={{ background: "#EAF4FB", border: "1px solid #D6EAF8", color: "#6FA8DC" }}
            >
              <Sparkles size={13} />
              3 new AI insights
            </div>

            <button
              className="relative p-2 rounded-lg transition-all"
              style={{ background: "#ffffff", border: "1px solid #D6EAF8", color: "#A7C7E7" }}
            >
              <Bell className="w-4 h-4" strokeWidth={2} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full" style={{ background: "#8FB8E0" }} />
            </button>

            <div
              className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-lg cursor-pointer transition-all"
              style={{ background: "#ffffff", border: "1px solid #D6EAF8" }}
            >
              <div className="w-7 h-7 rounded-md flex items-center justify-center" style={{ background: "linear-gradient(135deg, #A7C7E7, #6FA8DC)" }}>
                <span className="text-white font-semibold text-xs">A</span>
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-semibold leading-none" style={{ color: "#2F3A4A" }}>Alex M.</p>
                <p className="text-[10px] mt-0.5" style={{ color: "#A7C7E7" }}>Grade 10</p>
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
          <div className="lg:col-span-8">
            <LessonSummaries />
          </div>
          <div className="lg:col-span-4 flex flex-col gap-5">
            <FocusModeCard />
            <LearningPath />
          </div>
        </div>

      </div>

      {/* ── Floating Action Button ── */}
      <FloatingActionButton />
    </>
  );
}
