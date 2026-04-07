"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  Brain,
  Clock3,
  Coffee,
  Loader2,
  Pause,
  Play,
  RefreshCcw,
  Sparkles,
  Volume2,
} from "lucide-react";
import { useStudentDashboardContext } from "../StudentContext";
import { AttentionTracker, preloadAttentionModels } from "../lessons/AttentionTracker";
import { studentApi } from "@/lib/api";
import { toast } from "sonner";

const PRESETS = [
  { label: "Quick", minutes: 15 },
  { label: "Classic", minutes: 25 },
  { label: "Deep", minutes: 45 },
];

const BREAK_MINUTES = 5;

const AMBIENT_TRACKS = [
  { id: "off", label: "Silent Room" },
  { id: "rain", label: "Rain" },
  { id: "forest", label: "Forest" },
  { id: "lofi", label: "Lo-fi" },
];

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const minutes = Math.floor(safe / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (safe % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function FocusPage() {
  const { allProgress, xp, isLoading, engagementOverview } = useStudentDashboardContext();

  const [selectedPreset, setSelectedPreset] = useState(PRESETS[1]);
  const [mode, setMode] = useState<"focus" | "break">("focus");
  const [remainingSeconds, setRemainingSeconds] = useState(PRESETS[1].minutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionsDone, setSessionsDone] = useState(0);
  const [ambientTrack, setAmbientTrack] = useState(AMBIENT_TRACKS[0].id);
  const [showAttention, setShowAttention] = useState(false);

  useEffect(() => {
    void preloadAttentionModels();
  }, []);

  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
      setRemainingSeconds((previous) => {
        if (previous > 1) {
          return previous - 1;
        }

        if (mode === "focus") {
          setSessionsDone((value) => value + 1);
          setMode("break");
          return BREAK_MINUTES * 60;
        }

        setMode("focus");
        return selectedPreset.minutes * 60;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, mode, selectedPreset.minutes]);

  useEffect(() => {
    if (mode === "focus" && !isRunning) {
      setRemainingSeconds(selectedPreset.minutes * 60);
    }
  }, [selectedPreset.minutes, mode, isRunning]);

  const progress = useMemo(() => {
    const total = mode === "focus" ? selectedPreset.minutes * 60 : BREAK_MINUTES * 60;
    if (total <= 0) return 0;
    const done = total - remainingSeconds;
    return Math.round((done / total) * 100);
  }, [mode, remainingSeconds, selectedPreset.minutes]);

  const recommendedTasks = useMemo(() => {
    const inProgress = allProgress
      .filter((item) => !item.isCompleted)
      .sort((a, b) => (b.progressPercent ?? 0) - (a.progressPercent ?? 0))
      .slice(0, 3)
      .map((item) => ({
        id: item.id,
        title: item.lesson?.title ?? "Continue lesson",
        progress: item.progressPercent ?? 0,
      }));

    if (inProgress.length > 0) {
      return inProgress;
    }

    return [
      { id: "focus-1", title: "Review lesson summary", progress: 0 },
      { id: "focus-2", title: "Complete one chapter", progress: 0 },
      { id: "focus-3", title: "Take a quick practice quiz", progress: 0 },
    ];
  }, [allProgress]);

  const focusMinutesLogged =
    allProgress.reduce((sum, item) => sum + (item.timeSpentMin ?? 0), 0) +
    sessionsDone * selectedPreset.minutes;

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/student"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
          >
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Focus Mode</h1>
            <p className="text-sm text-gray-500">Distraction-free study sprint with smart attention support.</p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700">
          <Sparkles size={14} />
          Streak {xp.currentStreak ?? 0} days
        </div>
      </div>

      <section className="relative overflow-hidden rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-500 via-blue-500 to-indigo-600 p-6 text-white">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)", backgroundSize: "16px 16px" }} />
        <div className="relative grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
              <Clock3 size={13} /> {mode === "focus" ? "Focus Session" : "Break Session"}
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-tight">{formatClock(remainingSeconds)}</h2>
            <p className="mt-2 text-sm text-sky-100">
              {mode === "focus"
                ? "Keep your concentration on one lesson objective until the timer ends."
                : "Take a short reset. Hydrate, stretch, and return sharper."}
            </p>

            <div className="mt-4 h-2 w-full max-w-md overflow-hidden rounded-full bg-white/30">
              <motion.div
                className="h-full rounded-full bg-white"
                animate={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setSelectedPreset(preset);
                    setMode("focus");
                    setIsRunning(false);
                    setRemainingSeconds(preset.minutes * 60);
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
                    selectedPreset.label === preset.label
                      ? "border-white bg-white text-blue-600"
                      : "border-white/40 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  {preset.label} ({preset.minutes}m)
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl border border-white/25 bg-white/10 p-4 backdrop-blur">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-white/90">Session Controls</p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsRunning((value) => !value)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-blue-600 hover:bg-sky-50"
                >
                  {isRunning ? <Pause size={14} /> : <Play size={14} />}
                  {isRunning ? "Pause" : "Start"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("focus");
                    setIsRunning(false);
                    setRemainingSeconds(selectedPreset.minutes * 60);
                  }}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/50 bg-white/10 text-white hover:bg-white/20"
                >
                  <RefreshCcw size={14} />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg border border-white/25 bg-white/10 px-3 py-2">
                  <p className="text-white/90">Sessions done</p>
                  <p className="mt-0.5 text-lg font-bold text-white">{sessionsDone}</p>
                </div>
                <div className="rounded-lg border border-white/25 bg-white/10 px-3 py-2">
                  <p className="text-white/90">Focus logged</p>
                  <p className="mt-0.5 text-lg font-bold text-white">{focusMinutesLogged}m</p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                <div className="rounded-lg border border-white/25 bg-white/10 px-2 py-2 text-center">
                  <p className="text-white/85">Engagement</p>
                  <p className="mt-0.5 font-bold text-white">{engagementOverview.averageEngagement}%</p>
                </div>
                <div className="rounded-lg border border-white/25 bg-white/10 px-2 py-2 text-center">
                  <p className="text-white/85">Concentration</p>
                  <p className="mt-0.5 font-bold text-white">{engagementOverview.averageConcentration}%</p>
                </div>
                <div className="rounded-lg border border-white/25 bg-white/10 px-2 py-2 text-center">
                  <p className="text-white/85">Consistency</p>
                  <p className="mt-0.5 font-bold text-white">{engagementOverview.focusConsistency}%</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-800">Recommended Focus Tasks</h3>
            <Link href="/student/lessons" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
              Open Lessons
            </Link>
          </div>

          <div className="mt-4 space-y-2.5">
            {recommendedTasks.map((task) => (
              <div key={task.id} className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-gray-800 truncate">{task.title}</p>
                  <span className="text-xs font-semibold text-gray-500">{task.progress}%</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-200">
                  <div className="h-full rounded-full bg-blue-500" style={{ width: `${Math.max(0, Math.min(100, task.progress))}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h3 className="text-sm font-semibold text-gray-800">Ambient Sound</h3>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {AMBIENT_TRACKS.map((track) => (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setAmbientTrack(track.id)}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-all ${
                    ambientTrack === track.id
                      ? "border-blue-300 bg-blue-50 text-blue-700"
                      : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Volume2 size={12} />
                    {track.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-violet-200 bg-violet-50 p-5">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-violet-100 p-2 text-violet-700">
                <Brain size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-violet-900">Smart Attention</h3>
                <p className="mt-1 text-xs text-violet-700">
                  Enable camera-based focus tracking with local-only processing.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAttention(true)}
                  className="mt-3 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-700"
                >
                  Enable Tracking
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
            <p className="inline-flex items-center gap-1.5 font-semibold">
              <Coffee size={13} /> Break hint
            </p>
            <p className="mt-1">
              Stand up, stretch your shoulders, and drink water for 2-3 minutes between sessions.
            </p>
          </div>
        </section>
      </div>

      <AnimatePresence>
        {showAttention ? (
          <AttentionTracker
            onSessionSummary={(summary) => {
              const focusScore =
                summary.totalTimeSec > 0
                  ? Math.round((summary.focusedTimeSec / summary.totalTimeSec) * 100)
                  : summary.averageEngagement;

              const xpEarned = Math.max(
                10,
                Math.min(
                  120,
                  Math.round(summary.averageEngagement * 0.45 + focusScore * 0.35),
                ),
              );

              const isCorrect =
                summary.averageEngagement >= 60 &&
                focusScore >= 60 &&
                summary.distractedByPhoneCount <= 3;

              studentApi
                .completeBrainChallenge({
                  challengeKey: `focus-session-${Date.now()}`,
                  subject: "Focus Mode",
                  isCorrect,
                  xpEarned,
                  durationSec: summary.totalTimeSec,
                  engagementScore: summary.averageEngagement,
                  concentrationScore: Math.round((summary.averageEngagement + focusScore) / 2),
                  source: "FOCUS_MODE",
                })
                .then(() => {
                  if (isCorrect) {
                    toast.success(
                      `Focus session saved (+${xpEarned} XP). Engagement ${summary.averageEngagement}%`,
                    );
                  } else {
                    toast.warning(
                      `Session saved with low focus (${summary.averageEngagement}%). Keep improving.`,
                    );
                  }
                })
                .catch(() => {
                  toast.error("Could not save focus session result.");
                });
            }}
            onClose={() => {
              setShowAttention(false);
            }}
          />
        ) : null}
      </AnimatePresence>

      {isLoading ? (
        <div className="fixed bottom-6 right-6 inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 shadow-sm">
          <Loader2 size={14} className="animate-spin" /> Syncing progress
        </div>
      ) : null}
    </div>
  );
}
