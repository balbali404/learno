import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const moods = [
  { emoji: "😴", label: "Tired",   tip: "Try a 5-min power nap first ☕",    activeBg: "bg-slate-100 text-slate-700 border-slate-300" },
  { emoji: "😕", label: "Confused", tip: "Let's start with something easy 🌱", activeBg: "bg-amber-50 text-amber-700 border-amber-300" },
  { emoji: "😐", label: "Okay",    tip: "A calm mind is a learning mind 🧘",  activeBg: "bg-sky-50 text-sky-700 border-sky-300" },
  { emoji: "😊", label: "Good",    tip: "Perfect energy for new topics 🚀",   activeBg: "bg-teal-50 text-teal-700 border-teal-300" },
  { emoji: "🔥", label: "Focused", tip: "You're unstoppable today! 💪",       activeBg: "bg-violet-50 text-violet-700 border-violet-300" },
];

export function MoodCheckIn() {
  const [selected, setSelected] = useState<number | null>(null);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const active = selected !== null ? moods[selected] : null;

  return (
    <div className="relative bg-white border border-gray-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center gap-3">
      <span className="text-sm font-medium text-gray-600 shrink-0">How are you feeling today?</span>

      <div className="flex items-center gap-1.5 flex-wrap">
        {moods.map((mood, i) => (
          <button
            key={mood.label}
            onClick={() => setSelected(i)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
              selected === i
                ? mood.activeBg
                : "bg-gray-50 text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-100"
            }`}
          >
            <span>{mood.emoji}</span>
            {mood.label}
          </button>
        ))}
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="ml-auto text-xs font-medium text-gray-600 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-lg shrink-0"
          >
            {active.tip}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setDismissed(true)}
        className="absolute top-2 right-2 w-5 h-5 flex items-center justify-center text-gray-300 hover:text-gray-500 transition-colors rounded"
      >
        ×
      </button>
    </div>
  );
}
