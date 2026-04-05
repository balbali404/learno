"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search, Star, Clock, Zap, BookOpen,
  TrendingUp, Play, CheckCircle2, Lock,
  LayoutGrid, List, Flame
} from "lucide-react";
import { lessons, Lesson } from "../data/lessonsData";
import { LessonDetail } from "../lessons/LessonDetail";

const subjects = ["All", "Biology", "Mathematics", "History", "Physics", "English"];
const difficulties = ["All", "Beginner", "Intermediate", "Advanced"];

type ViewMode = "grid" | "list";

function LessonCard({ lesson, onClick, viewMode }: { lesson: Lesson; onClick: () => void; viewMode: ViewMode }) {
  const isGrid = viewMode === "grid";

  const difficultyStyle = {
    Beginner:     "bg-green-50 text-green-700 border-green-200",
    Intermediate: "bg-amber-50 text-amber-700 border-amber-200",
    Advanced:     "bg-red-50 text-red-700 border-red-200",
  }[lesson.difficulty];

  const accentBar: Record<string, string> = {
    Biology:     "bg-teal-500",
    Mathematics: "bg-blue-500",
    History:     "bg-amber-500",
    Physics:     "bg-violet-500",
    English:     "bg-rose-500",
  };
  const barColor = accentBar[lesson.subject] || "bg-blue-500";

  const subjectBadge: Record<string, string> = {
    Biology:     "bg-teal-50 text-teal-700",
    Mathematics: "bg-blue-50 text-blue-700",
    History:     "bg-amber-50 text-amber-700",
    Physics:     "bg-violet-50 text-violet-700",
    English:     "bg-rose-50 text-rose-700",
  };
  const badgeColor = subjectBadge[lesson.subject] || "bg-gray-50 text-gray-700";

  if (!isGrid) {
    return (
      <div
        onClick={onClick}
        className="group bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:border-gray-300 hover:shadow-sm transition-all"
      >
        {/* Color bar */}
        <div className={`w-1 self-stretch rounded-full ${barColor} shrink-0`} />

        {/* Emoji */}
        <div className="w-11 h-11 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-xl shrink-0">
          {lesson.emoji}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${difficultyStyle}`}>
              {lesson.difficulty}
            </span>
            <span className="text-[11px] text-gray-400">{lesson.subject}</span>
          </div>
          <p className="text-sm font-semibold text-gray-800 truncate">{lesson.title}</p>
          <p className="text-xs text-gray-500 truncate mt-0.5">{lesson.summary}</p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-center hidden sm:block">
            <p className="text-sm font-semibold text-gray-800">{lesson.progress}%</p>
            <p className="text-[10px] text-gray-400">done</p>
          </div>
          <div className="w-20 hidden md:block">
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${lesson.progress}%` }} />
            </div>
            <p className="text-[10px] text-gray-400 mt-1 text-right">{lesson.lastStudied}</p>
          </div>
          <button
            className={`p-2 rounded-lg ${barColor} text-white hover:opacity-90 transition-opacity`}
          >
            <Play size={13} strokeWidth={2} fill="currentColor" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className="group bg-white border border-gray-200 rounded-xl overflow-hidden cursor-pointer hover:border-gray-300 hover:shadow-md transition-all flex flex-col"
    >
      {/* Card header */}
      <div className="relative h-28 bg-gray-50 flex items-center justify-center border-b border-gray-100">
        <div className={`absolute top-0 left-0 right-0 h-0.5 ${barColor}`} />
        <span className="text-4xl">{lesson.emoji}</span>

        {/* Badges */}
        <div className="absolute top-3 left-3">
          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-md border ${difficultyStyle}`}>
            {lesson.difficulty}
          </span>
        </div>
        <div className="absolute top-3 right-3">
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-white border border-gray-200 text-gray-600 flex items-center gap-1">
            <Star size={8} fill="currentColor" className="text-amber-400" /> {lesson.rating}
          </span>
        </div>

        {/* Progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-100">
          <div className={`h-full ${barColor}`} style={{ width: `${lesson.progress}%` }} />
        </div>
      </div>

      {/* Card body */}
      <div className="p-4 flex flex-col gap-3 flex-1">
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-md ${badgeColor}`}>
              {lesson.subject}
            </span>
            <span className="text-[11px] text-gray-400 flex items-center gap-1">
              <Clock size={10} strokeWidth={2} /> {lesson.totalDuration}m
            </span>
          </div>
          <h3 className="text-sm font-semibold text-gray-800 leading-snug">{lesson.title}</h3>
          <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">{lesson.summary}</p>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3 text-[11px] text-gray-400">
          <span className="flex items-center gap-1">
            <BookOpen size={10} strokeWidth={2} /> {lesson.chapters.length} ch.
          </span>
          <span className="flex items-center gap-1">
            <Zap size={10} strokeWidth={2} className="text-amber-400" /> +{lesson.xp} XP
          </span>
          <span className="flex items-center gap-1">
            <TrendingUp size={10} strokeWidth={2} /> {lesson.totalStudents.toLocaleString()}
          </span>
        </div>

        {/* Progress */}
        <div className="mt-auto">
          <div className="flex justify-between text-[11px] text-gray-500 mb-1">
            <span>Progress</span>
            <span className="font-medium text-gray-700">{lesson.progress}%</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-3">
            <div className={`h-full rounded-full ${barColor}`} style={{ width: `${lesson.progress}%` }} />
          </div>
          <div className="flex justify-between text-[10px] text-gray-400 mb-3">
            <span>{lesson.lastStudied}</span>
            <span>{lesson.chapters.filter((c) => c.completed).length}/{lesson.chapters.length} done</span>
          </div>
        </div>

        <button className={`w-full py-2 rounded-lg text-xs font-medium text-white ${barColor} hover:opacity-90 flex items-center justify-center gap-1.5 transition-opacity`}>
          {lesson.progress > 0 ? (
            <><Play size={12} fill="currentColor" strokeWidth={2} /> Continue</>
          ) : (
            <><Zap size={12} strokeWidth={2} /> Start Lesson</>
          )}
        </button>
      </div>
    </div>
  );
}

export function MyLessonsPage() {
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const filtered = lessons.filter((l) => {
    if (search && !l.title.toLowerCase().includes(search.toLowerCase()) && !l.subject.toLowerCase().includes(search.toLowerCase())) return false;
    if (subject !== "All" && l.subject !== subject) return false;
    if (difficulty !== "All" && l.difficulty !== difficulty) return false;
    return true;
  });

  const totalProgress = Math.round(lessons.reduce((acc, l) => acc + l.progress, 0) / lessons.length);
  const completedLessons = lessons.filter((l) => l.progress === 100).length;
  const inProgress = lessons.filter((l) => l.progress > 0 && l.progress < 100).length;

  // ── Lesson Detail View ────────────────────────────────────────
  if (selectedLesson) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="detail"
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-30 overflow-hidden bg-gray-50"
        >
          <div className="relative z-10 h-full overflow-hidden flex flex-col">
            <LessonDetail lesson={selectedLesson} onBack={() => setSelectedLesson(null)} />
          </div>
        </motion.div>
      </AnimatePresence>
    );
  }

  // ── Lessons Grid View ─────────────────────────────────────────
  return (
    <div className="flex flex-col gap-6 pb-16">

      {/* ── Page Header ── */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-50 rounded-lg">
            <BookOpen size={18} className="text-blue-500" strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-gray-900" style={{ fontWeight: 700, fontSize: "1.25rem" }}>My Lessons</h1>
            <p className="text-xs text-gray-500 mt-0.5">Continue where you left off, or explore something new.</p>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-2">
          {[
            { label: "Avg. Progress", value: `${totalProgress}%`, icon: "📈" },
            { label: "In Progress",   value: inProgress,          icon: "🔄" },
            { label: "Completed",     value: completedLessons,    icon: "✅" },
          ].map((s) => (
            <div key={s.label} className="hidden sm:block text-center bg-white border border-gray-200 rounded-xl px-4 py-2.5">
              <div className="text-base mb-0.5">{s.icon}</div>
              <p className="text-sm font-semibold text-gray-800">{s.value}</p>
              <p className="text-[10px] text-gray-400">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Streak Banner ── */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🔥</span>
          <div>
            <p className="text-sm font-semibold text-gray-800">5-Day Study Streak!</p>
            <p className="text-xs text-gray-500">You've studied every day this week. Keep the momentum!</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                i < 5
                  ? "bg-blue-500 text-white"
                  : "bg-gray-100 text-gray-300"
              }`}>
                {i < 5 ? <CheckCircle2 size={13} strokeWidth={2.5} /> : <span className="text-[10px]">{d}</span>}
              </div>
              <span className={`text-[9px] font-medium ${i < 5 ? "text-blue-500" : "text-gray-300"}`}>{d}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Search + Filters ── */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" strokeWidth={2} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search lessons..."
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-white border border-gray-200 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
          />
        </div>

        {/* Subject filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
          {subjects.map((s) => (
            <button
              key={s}
              onClick={() => setSubject(s)}
              className={`shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg border transition-all ${
                subject === s
                  ? "bg-blue-500 text-white border-blue-500"
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {/* Difficulty */}
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="text-xs font-medium px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-600 focus:outline-none focus:border-blue-400 cursor-pointer"
          >
            {difficulties.map((d) => <option key={d}>{d}</option>)}
          </select>

          {/* View toggle */}
          <div className="flex items-center bg-white border border-gray-200 rounded-lg p-0.5 gap-0.5">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-md transition-all ${viewMode === "grid" ? "bg-blue-500 text-white" : "text-gray-400 hover:text-gray-600"}`}
            >
              <LayoutGrid size={14} strokeWidth={2} />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-md transition-all ${viewMode === "list" ? "bg-blue-500 text-white" : "text-gray-400 hover:text-gray-600"}`}
            >
              <List size={14} strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>

      {/* ── Results count ── */}
      <div className="flex items-center justify-between -mt-2">
        <p className="text-xs text-gray-500">
          <span className="font-semibold text-gray-700">{filtered.length}</span> lesson{filtered.length !== 1 ? "s" : ""} found
        </p>
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <Flame size={12} className="text-orange-400" strokeWidth={2} />
          Sort: Most Recent
        </div>
      </div>

      {/* ── Lesson Grid / List ── */}
      <AnimatePresence mode="wait">
        {filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-lg font-semibold text-gray-700 mb-1">No lessons found</h3>
            <p className="text-sm text-gray-400">Try a different search or filter</p>
            <button
              onClick={() => { setSearch(""); setSubject("All"); setDifficulty("All"); }}
              className="mt-5 px-5 py-2 rounded-lg bg-blue-50 text-blue-600 text-sm font-medium hover:bg-blue-100 transition-colors border border-blue-100"
            >
              Clear filters
            </button>
          </motion.div>
        ) : (
          <div className={viewMode === "grid" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" : "flex flex-col gap-2"}>
            {filtered.map((lesson, i) => (
              <motion.div
                key={lesson.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <LessonCard
                  lesson={lesson}
                  onClick={() => setSelectedLesson(lesson)}
                  viewMode={viewMode}
                />
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* ── Coming Soon ── */}
      <div className="mt-2">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Coming Soon</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { title: "Chemistry Basics", subject: "Chemistry", emoji: "⚗️", color: "bg-cyan-50" },
            { title: "Geography & Maps", subject: "Geography", emoji: "🌍", color: "bg-green-50" },
            { title: "Art History",      subject: "Art",       emoji: "🎨", color: "bg-pink-50"  },
          ].map((c) => (
            <div
              key={c.title}
              className="bg-white border border-dashed border-gray-200 rounded-xl p-4 flex items-center gap-3 opacity-60"
            >
              <div className={`w-10 h-10 rounded-xl ${c.color} flex items-center justify-center text-xl shrink-0`}>
                {c.emoji}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">{c.title}</p>
                <p className="text-xs text-gray-400">{c.subject}</p>
              </div>
              <div className="ml-auto">
                <Lock size={14} className="text-gray-300" strokeWidth={2} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
