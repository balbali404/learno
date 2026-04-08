import { motion } from "motion/react";
import { Trophy, Zap, CheckCircle2, Circle } from "lucide-react";

const missions = [
  { label: "Complete 1 lesson summary", xp: 50, done: true  },
  { label: "Study for 30 minutes",      xp: 30, done: true  },
  { label: "Answer 5 quiz questions",   xp: 40, done: false },
  { label: "Review yesterday's notes",  xp: 20, done: false },
];

const LEVEL        = 12;
const CURRENT_XP   = 2340;
const NEXT_LEVEL_XP = 3000;
const PCT          = Math.round((CURRENT_XP / NEXT_LEVEL_XP) * 100);

export function XPLevelCard() {
  return (
    <div
      className="rounded-xl p-5 flex flex-col gap-4 h-full"
      style={{ background: "#ffffff", border: "1px solid #D6EAF8" }}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg" style={{ background: "#EAF4FB" }}>
              <Trophy size={15} style={{ color: "#6FA8DC" }} strokeWidth={2} />
            </div>
            <span className="text-[11px] font-medium uppercase tracking-wider" style={{ color: "#A7C7E7" }}>Scholar Rank</span>
          </div>
          <p className="mb-0.5" style={{ fontWeight: 700, fontSize: "1.25rem", color: "#2F3A4A" }}>
            Level {LEVEL}
          </p>
          <p className="text-xs" style={{ color: "#8FB8E0" }}>⭐ Knowledge Seeker</p>
        </div>

        {/* Level badge */}
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ background: "#EAF4FB", border: "1px solid #D6EAF8" }}
        >
          <span style={{ color: "#6FA8DC", fontWeight: 700, fontSize: "1.1rem" }}>{LEVEL}</span>
        </div>
      </div>

      {/* XP Bar */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-1 text-xs" style={{ color: "#8FB8E0" }}>
            <Zap size={11} style={{ color: "#8FB8E0" }} strokeWidth={2.5} />
            <span className="font-medium" style={{ color: "#2F3A4A" }}>{CURRENT_XP.toLocaleString()}</span>
            <span>/ {NEXT_LEVEL_XP.toLocaleString()} XP</span>
          </div>
          <span className="text-[11px] font-medium" style={{ color: "#6FA8DC" }}>{PCT}% to Lv.{LEVEL + 1}</span>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ background: "#EAF4FB" }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${PCT}%` }}
            transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
            className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg, #A7C7E7, #6FA8DC)" }}
          />
        </div>
      </div>

      {/* Daily Missions */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#A7C7E7" }}>Daily Missions</span>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full" style={{ background: "#EAF4FB", color: "#8FB8E0" }}>
            {missions.filter((m) => m.done).length}/{missions.length}
          </span>
        </div>
        <div className="space-y-2">
          {missions.map((m, i) => (
            <div
              key={i}
              className="flex items-center gap-2.5 p-2.5 rounded-lg border transition-colors"
              style={{
                background: m.done ? "#EAF4FB" : "#ffffff",
                borderColor: m.done ? "#D6EAF8" : "#EAF4FB",
              }}
            >
              {m.done ? (
                <CheckCircle2 size={15} style={{ color: "#8FB8E0" }} className="shrink-0" strokeWidth={2} />
              ) : (
                <Circle size={15} style={{ color: "#C2DFF5" }} className="shrink-0" strokeWidth={2} />
              )}
              <span className="text-xs flex-1" style={{ color: m.done ? "#A7C7E7" : "#2F3A4A", textDecoration: m.done ? "line-through" : "none" }}>
                {m.label}
              </span>
              <span
                className="text-[10px] font-medium px-1.5 py-0.5 rounded-md"
                style={{
                  background: m.done ? "#D6EAF8" : "#EAF4FB",
                  color: m.done ? "#6FA8DC" : "#8FB8E0",
                }}
              >
                +{m.xp} XP
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
