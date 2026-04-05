import { motion } from "motion/react";
import { Crown, TrendingUp, TrendingDown, Minus } from "lucide-react";

const students = [
  { name: "Zara K.",  avatar: "Z", color: "bg-violet-500", pts: 4820, change: "up",   you: false },
  { name: "Alex M.",  avatar: "A", color: "bg-blue-500",   pts: 4340, change: "up",   you: true },
  { name: "Jamie L.", avatar: "J", color: "bg-teal-500",   pts: 3990, change: "same", you: false },
  { name: "Sam P.",   avatar: "S", color: "bg-amber-500",  pts: 3710, change: "down", you: false },
  { name: "Mia R.",   avatar: "M", color: "bg-rose-500",   pts: 3450, change: "up",   you: false },
];

const medalEmojis = ["🥇", "🥈", "🥉"];

export function LeaderboardWidget() {
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-amber-50 rounded-lg">
            <Crown size={15} className="text-amber-500" strokeWidth={2} />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800 leading-none">Class Leaderboard</p>
            <p className="text-xs text-gray-400 mt-0.5">This week · Grade 10</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-green-600 bg-green-50 px-2.5 py-1 rounded-full border border-green-100">
          <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
          Live
        </div>
      </div>

      {/* List */}
      <div className="px-4 py-3 space-y-1">
        {students.map((s, i) => (
          <div
            key={s.name}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
              s.you
                ? "bg-blue-50 border border-blue-100"
                : "hover:bg-gray-50"
            }`}
          >
            {/* Rank */}
            <div className="w-6 text-center shrink-0">
              {i < 3 ? (
                <span className="text-base">{medalEmojis[i]}</span>
              ) : (
                <span className="text-xs font-medium text-gray-400">#{i + 1}</span>
              )}
            </div>

            {/* Avatar */}
            <div
              className={`w-7 h-7 rounded-lg ${s.color} flex items-center justify-center text-white font-semibold text-xs shrink-0`}
            >
              {s.avatar}
            </div>

            {/* Name + pts */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className={`text-xs font-medium truncate ${s.you ? "text-blue-700" : "text-gray-800"}`}>
                  {s.name}
                </span>
                {s.you && (
                  <span className="text-[9px] font-semibold text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded">
                    YOU
                  </span>
                )}
              </div>
              <p className="text-[11px] text-gray-400">{s.pts.toLocaleString()} pts</p>
            </div>

            {/* Trend */}
            <div
              className={`shrink-0 ${
                s.change === "up"
                  ? "text-green-500"
                  : s.change === "down"
                  ? "text-red-400"
                  : "text-gray-300"
              }`}
            >
              {s.change === "up" ? (
                <TrendingUp size={13} strokeWidth={2} />
              ) : s.change === "down" ? (
                <TrendingDown size={13} strokeWidth={2} />
              ) : (
                <Minus size={13} strokeWidth={2} />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="px-4 pb-4">
        <button className="w-full py-2 rounded-lg border border-gray-200 text-gray-600 text-xs font-medium hover:bg-gray-50 hover:border-gray-300 transition-colors">
          View Full Leaderboard →
        </button>
      </div>
    </div>
  );
}
