"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Zap, RefreshCw, Trophy, Clock } from "lucide-react";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { useStudentDashboardContext } from "./StudentContext";

const questions = [
  {
    q: "What is the powerhouse of the cell?",
    options: ["Nucleus", "Ribosome", "Mitochondria", "Golgi Apparatus"],
    answer: 2,
    subject: "Biology 🌿",
    xp: 40,
  },
  {
    q: "What is 15% of 200?",
    options: ["25", "30", "35", "40"],
    answer: 1,
    subject: "Math 🔢",
    xp: 30,
  },
  {
    q: "In which year did World War II end?",
    options: ["1943", "1944", "1945", "1946"],
    answer: 2,
    subject: "History 📜",
    xp: 35,
  },
  {
    q: "What force keeps planets in orbit?",
    options: ["Friction", "Gravity", "Magnetism", "Tension"],
    answer: 1,
    subject: "Physics ⚡",
    xp: 35,
  },
];

const TIMER_START = 30;

export function DailyChallenge() {
  const { completeBrainChallenge, xp, refresh } = useStudentDashboardContext();
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);
  const [sessionXP, setSessionXP] = useState(0);
  const [timer, setTimer] = useState(TIMER_START);
  const [timeUp, setTimeUp] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const q = questions[qIdx % questions.length];

  useEffect(() => {
    if (selected !== null || timeUp) return;
    intervalRef.current = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          clearInterval(intervalRef.current!);
          setTimeUp(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current!);
  }, [selected, timeUp, qIdx]);

  const handleSelect = async (i: number) => {
    if (selected !== null || timeUp) return;
    clearInterval(intervalRef.current!);
    setSelected(i);
    const isCorrect = i === q.answer;
    if (isCorrect) {
      setStreak((s) => s + 1);
      setSessionXP((x) => x + q.xp);
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#3b82f6", "#22d3ee", "#fb923c", "#fbbf24", "#4ade80"],
        scalar: 0.9,
      });
    } else {
      setStreak(0);
    }

    setIsSaving(true);
    try {
      const result = await completeBrainChallenge({
        challengeKey: `dashboard-${qIdx}`,
        subject: q.subject,
        isCorrect,
        xpEarned: q.xp,
        durationSec: TIMER_START - timer,
      });

      if (result.newAchievements.length > 0) {
        toast.success(
          `New achievement unlocked: ${result.newAchievements[0]?.name ?? "Achievement"}`,
        );
      }
    } catch {
      toast.error("We could not save this challenge result.");
    } finally {
      setIsSaving(false);
      refresh().catch(() => null);
    }
  };

  const handleNext = () => {
    setQIdx((i) => i + 1);
    setSelected(null);
    setTimeUp(false);
    setTimer(TIMER_START);
  };

  const pct = (timer / TIMER_START) * 100;
  const timerColor =
    timer > 15 ? "bg-blue-500" : timer > 8 ? "bg-amber-500" : "bg-red-500";
  const timerText =
    timer > 15 ? "text-blue-600" : timer > 8 ? "text-amber-600" : "text-red-600";

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col h-full">
      {/* Thin accent top bar */}
      <div className="h-0.5 w-full bg-blue-500" />

      <div className="p-5 flex flex-col gap-4 flex-1">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-50 rounded-lg">
              <Zap size={16} className="text-amber-500" strokeWidth={2} />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800 leading-none">Brain Challenge</p>
              <p className="text-xs text-gray-400 mt-0.5">{q.subject}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {streak >= 2 && (
              <span className="text-[11px] font-medium bg-orange-50 text-orange-600 px-2 py-1 rounded-md border border-orange-100">
                🔥 {streak}x Streak
              </span>
            )}
            <span className="text-[11px] font-medium bg-blue-50 text-blue-600 px-2 py-1 rounded-md border border-blue-100 flex items-center gap-1">
              <Trophy size={10} />
              +{sessionXP} session XP
            </span>
            <span className="text-[11px] font-medium bg-slate-50 text-slate-600 px-2 py-1 rounded-md border border-slate-100">
              Total {xp.totalXP} XP
            </span>
          </div>
        </div>

        {/* Timer */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[11px] text-gray-400 flex items-center gap-1">
              <Clock size={10} strokeWidth={2} />
              Time remaining
            </span>
            <span className={`text-xs font-medium ${timerText}`}>{timer}s</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <motion.div
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.3 }}
              className={`h-full rounded-full ${timerColor}`}
            />
          </div>
        </div>

        {/* Question */}
        <AnimatePresence mode="wait">
          <motion.div
            key={qIdx}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
          >
            <p className="text-sm font-semibold text-gray-800 leading-snug mb-3">{q.q}</p>
            <div className="grid grid-cols-2 gap-2">
              {q.options.map((opt, i) => {
                const isCorrect = i === q.answer;
                const isSelected = selected === i;
                const revealed = selected !== null || timeUp;

                let cls =
                  "bg-gray-50 border-gray-200 text-gray-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700";
                if (revealed) {
                  if (isCorrect)
                    cls = "bg-green-50 border-green-400 text-green-800";
                  else if (isSelected)
                    cls = "bg-red-50 border-red-400 text-red-700";
                  else
                    cls = "bg-gray-50 border-gray-200 text-gray-400 opacity-50";
                }

                return (
                    <button
                      key={i}
                      onClick={() => void handleSelect(i)}
                      disabled={revealed || isSaving}
                      className={`relative text-left p-3 rounded-lg border-2 text-xs font-medium transition-all ${cls}`}
                    >
                    <span className="text-[10px] opacity-50 mr-1">{["A", "B", "C", "D"][i]}.</span>
                    {opt}
                    {revealed && isCorrect && (
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-green-500 text-xs">✓</span>
                    )}
                    {revealed && isSelected && !isCorrect && (
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-red-400 text-xs">✗</span>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Feedback + Next */}
        <AnimatePresence>
          {(selected !== null || timeUp) && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between mt-auto"
            >
                <div
                  className={`text-xs font-medium px-3 py-2 rounded-lg ${
                  selected === q.answer
                    ? "bg-green-50 text-green-700 border border-green-100"
                    : timeUp
                    ? "bg-gray-100 text-gray-600"
                    : "bg-red-50 text-red-700 border border-red-100"
                }`}
              >
                {timeUp && selected === null
                  ? `⏰ Time's up! Answer: ${q.options[q.answer]}`
                  : selected === q.answer
                  ? `🎉 Correct! +${q.xp} XP`
                  : `😅 Not quite! Correct: ${q.options[q.answer]}`}
                </div>
                <button
                  onClick={handleNext}
                  disabled={isSaving}
                  className="flex items-center gap-1.5 bg-blue-500 hover:bg-blue-600 text-white text-xs font-medium px-3.5 py-2 rounded-lg transition-colors"
                >
                  Next <RefreshCw size={12} strokeWidth={2.5} />
                </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
