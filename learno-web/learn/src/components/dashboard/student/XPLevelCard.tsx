import { motion } from "motion/react";
import { Trophy, Zap, CheckCircle2, Circle } from "lucide-react";
import { formatNumber } from "./ui/utils";

const missions = [
  { label: "Complete 1 lesson summary", xp: 50, done: true },
  { label: "Study for 30 minutes",      xp: 30, done: true },
  { label: "Answer 5 quiz questions",   xp: 40, done: false },
  { label: "Review yesterday's notes",  xp: 20, done: false },
];

const LEVEL = 12;
const CURRENT_XP = 2340;
const NEXT_LEVEL_XP = 3000;
const PCT = Math.round((CURRENT_XP / NEXT_LEVEL_XP) * 100);

export function XPLevelCard() {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-4 h-full">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 bg-amber-50 rounded-lg">
              <Trophy size={15} className="text-amber-500" strokeWidth={2} />
            </div>
            <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Scholar Rank</span>
          </div>
          <p className="text-gray-900 mb-0.5" style={{ fontWeight: 700, fontSize: "1.25rem" }}>
            Level {LEVEL}
          </p>
          <p className="text-xs text-gray-500">⭐ Knowledge Seeker</p>
        </div>

        {/* Level badge */}
        <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center">
          <span className="text-amber-600 font-bold" style={{ fontSize: "1.1rem" }}>{LEVEL}</span>
        </div>
      </div>

      {/* XP Bar */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Zap size={11} className="text-amber-400" strokeWidth={2.5} />
            <span className="font-medium text-gray-700">{formatNumber(CURRENT_XP)}</span>
            <span className="text-gray-400">/ {formatNumber(NEXT_LEVEL_XP)} XP</span>
          </div>
          <span className="text-[11px] font-medium text-blue-600">{PCT}% to Lv.{LEVEL + 1}</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${PCT}%` }}
            transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
            className="h-full bg-blue-500 rounded-full"
          />
        </div>
      </div>

      {/* Daily Missions */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Daily Missions</span>
          <span className="text-[11px] font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
            {missions.filter((m) => m.done).length}/{missions.length}
          </span>
        </div>
        <div className="space-y-2">
          {missions.map((m, i) => (
            <div
              key={i}
              className={`flex items-center gap-2.5 p-2.5 rounded-lg border transition-colors ${
                m.done ? "bg-green-50 border-green-100" : "bg-gray-50 border-gray-100"
              }`}
            >
              {m.done ? (
                <CheckCircle2 size={15} className="text-green-500 shrink-0" strokeWidth={2} />
              ) : (
                <Circle size={15} className="text-gray-300 shrink-0" strokeWidth={2} />
              )}
              <span className={`text-xs flex-1 ${m.done ? "text-gray-400 line-through" : "text-gray-700"}`}>
                {m.label}
              </span>
              <span
                className={`text-[10px] font-medium px-1.5 py-0.5 rounded-md ${
                  m.done ? "bg-green-100 text-green-600" : "bg-gray-200 text-gray-500"
                }`}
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
