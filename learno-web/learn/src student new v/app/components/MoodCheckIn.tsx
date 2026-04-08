import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const moods = [
  { emoji: "😴", label: "Tired",   tip: "Try a 5-min power nap first ☕"    },
  { emoji: "😕", label: "Confused", tip: "Let's start with something easy 🌱" },
  { emoji: "😐", label: "Okay",    tip: "A calm mind is a learning mind 🧘"  },
  { emoji: "😊", label: "Good",    tip: "Perfect energy for new topics 🚀"   },
  { emoji: "🔥", label: "Focused", tip: "You're unstoppable today! 💪"       },
];

export function MoodCheckIn() {
  const [selected, setSelected]   = useState<number | null>(null);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const active = selected !== null ? moods[selected] : null;

  return (
    <div
      className="relative rounded-xl px-5 py-3.5 flex flex-wrap items-center gap-3"
      style={{ background: "#ffffff", border: "1px solid #D6EAF8" }}
    >
      <span className="text-sm font-medium shrink-0" style={{ color: "#2F3A4A" }}>How are you feeling today?</span>

      <div className="flex items-center gap-1.5 flex-wrap">
        {moods.map((mood, i) => (
          <button
            key={mood.label}
            onClick={() => setSelected(i)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all"
            style={{
              background: selected === i ? "#EAF4FB" : "#F7FBFF",
              color: selected === i ? "#4A8CC0" : "#2F3A4A",
              borderColor: selected === i ? "#8FB8E0" : "#D6EAF8",
            }}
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
            className="ml-auto text-xs font-medium px-3 py-1.5 rounded-lg shrink-0"
            style={{ background: "#EAF4FB", border: "1px solid #D6EAF8", color: "#4A8CC0" }}
          >
            {active.tip}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setDismissed(true)}
        className="absolute top-2 right-2 w-5 h-5 flex items-center justify-center transition-colors rounded"
        style={{ color: "#C2DFF5" }}
      >
        ×
      </button>
    </div>
  );
}
