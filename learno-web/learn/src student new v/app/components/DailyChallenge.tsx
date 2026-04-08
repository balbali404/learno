import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Zap, RefreshCw, Trophy, Clock } from "lucide-react";
import confetti from "canvas-confetti";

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
  const [qIdx, setQIdx]       = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [streak, setStreak]   = useState(0);
  const [totalXP, setTotalXP] = useState(0);
  const [timer, setTimer]     = useState(TIMER_START);
  const [timeUp, setTimeUp]   = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const q = questions[qIdx % questions.length];

  useEffect(() => {
    if (selected !== null || timeUp) return;
    intervalRef.current = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) { clearInterval(intervalRef.current!); setTimeUp(true); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current!);
  }, [selected, timeUp, qIdx]);

  const handleSelect = (i: number) => {
    if (selected !== null || timeUp) return;
    clearInterval(intervalRef.current!);
    setSelected(i);
    if (i === q.answer) {
      setStreak((s) => s + 1);
      setTotalXP((x) => x + q.xp);
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#6FA8DC", "#8FB8E0", "#A7C7E7", "#C2DFF5", "#D6EAF8"],
        scalar: 0.9,
      });
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    setQIdx((i) => i + 1);
    setSelected(null);
    setTimeUp(false);
    setTimer(TIMER_START);
  };

  const pct = (timer / TIMER_START) * 100;
  const timerBarColor = timer > 15 ? "#6FA8DC" : timer > 8 ? "#8FB8E0" : "#A7C7E7";
  const timerTextColor = timer > 15 ? "#6FA8DC" : timer > 8 ? "#8FB8E0" : "#A7C7E7";

  return (
    <div
      className="rounded-xl overflow-hidden flex flex-col h-full"
      style={{ background: "#ffffff", border: "1px solid #D6EAF8" }}
    >
      {/* Accent top bar */}
      <div className="h-0.5 w-full" style={{ background: "linear-gradient(90deg, #A7C7E7, #6FA8DC)" }} />

      <div className="p-5 flex flex-col gap-4 flex-1">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg" style={{ background: "#EAF4FB" }}>
              <Zap size={16} style={{ color: "#6FA8DC" }} strokeWidth={2} />
            </div>
            <div>
              <p className="text-sm font-semibold leading-none" style={{ color: "#2F3A4A" }}>Brain Challenge</p>
              <p className="text-xs mt-0.5" style={{ color: "#A7C7E7" }}>{q.subject}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {streak >= 2 && (
              <span
                className="text-[11px] font-medium px-2 py-1 rounded-md border"
                style={{ background: "#EAF4FB", color: "#6FA8DC", borderColor: "#D6EAF8" }}
              >
                🔥 {streak}x Streak
              </span>
            )}
            <span
              className="text-[11px] font-medium px-2 py-1 rounded-md border flex items-center gap-1"
              style={{ background: "#EAF4FB", color: "#6FA8DC", borderColor: "#D6EAF8" }}
            >
              <Trophy size={10} />
              {totalXP} XP
            </span>
          </div>
        </div>

        {/* Timer */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[11px] flex items-center gap-1" style={{ color: "#A7C7E7" }}>
              <Clock size={10} strokeWidth={2} />
              Time remaining
            </span>
            <span className="text-xs font-medium" style={{ color: timerTextColor }}>{timer}s</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "#EAF4FB" }}>
            <motion.div
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.3 }}
              className="h-full rounded-full"
              style={{ background: timerBarColor }}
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
            <p className="text-sm font-semibold leading-snug mb-3" style={{ color: "#2F3A4A" }}>{q.q}</p>
            <div className="grid grid-cols-2 gap-2">
              {q.options.map((opt, i) => {
                const isCorrect  = i === q.answer;
                const isSelected = selected === i;
                const revealed   = selected !== null || timeUp;

                let bgColor = "#F7FBFF";
                let borderColor = "#D6EAF8";
                let textColor = "#2F3A4A";
                let opacity = 1;

                if (revealed) {
                  if (isCorrect) {
                    bgColor = "#EAF4FB"; borderColor = "#8FB8E0"; textColor = "#4A8CC0";
                  } else if (isSelected) {
                    bgColor = "#D6EAF8"; borderColor = "#A7C7E7"; textColor = "#6FA8DC";
                  } else {
                    bgColor = "#F7FBFF"; borderColor = "#EAF4FB"; textColor = "#A7C7E7"; opacity = 0.5;
                  }
                }

                return (
                  <button
                    key={i}
                    onClick={() => handleSelect(i)}
                    disabled={revealed}
                    className="relative text-left p-3 rounded-lg border-2 text-xs font-medium transition-all"
                    style={{ background: bgColor, borderColor, color: textColor, opacity }}
                  >
                    <span className="text-[10px] opacity-50 mr-1">{["A", "B", "C", "D"][i]}.</span>
                    {opt}
                    {revealed && isCorrect  && <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs" style={{ color: "#6FA8DC" }}>✓</span>}
                    {revealed && isSelected && !isCorrect && <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs" style={{ color: "#8FB8E0" }}>✗</span>}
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
                className="text-xs font-medium px-3 py-2 rounded-lg border"
                style={{
                  background: selected === q.answer ? "#EAF4FB" : "#F7FBFF",
                  color: selected === q.answer ? "#4A8CC0" : "#8FB8E0",
                  borderColor: selected === q.answer ? "#D6EAF8" : "#EAF4FB",
                }}
              >
                {timeUp && selected === null
                  ? `⏰ Time's up! Answer: ${q.options[q.answer]}`
                  : selected === q.answer
                  ? `🎉 Correct! +${q.xp} XP`
                  : `😅 Not quite! Correct: ${q.options[q.answer]}`}
              </div>
              <button
                onClick={handleNext}
                className="flex items-center gap-1.5 text-white text-xs font-medium px-3.5 py-2 rounded-lg transition-opacity hover:opacity-90"
                style={{ background: "linear-gradient(135deg, #A7C7E7, #6FA8DC)" }}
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
