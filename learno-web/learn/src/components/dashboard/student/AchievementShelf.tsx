import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Trophy } from "lucide-react";

const badges = [
  { id: 1, emoji: "🔥", name: "On Fire",      desc: "Maintained a 5-day streak",          rarity: "Rare",      color: "bg-orange-100 text-orange-500", unlocked: true  },
  { id: 2, emoji: "⚡", name: "Speed Demon",  desc: "Finished a lesson in record time",    rarity: "Uncommon",  color: "bg-amber-100 text-amber-500",   unlocked: true  },
  { id: 3, emoji: "🧠", name: "Big Brain",    desc: "Scored 100% on a quiz",               rarity: "Epic",      color: "bg-violet-100 text-violet-500", unlocked: true  },
  { id: 4, emoji: "📚", name: "Bookworm",     desc: "Read 10 lesson summaries",            rarity: "Common",    color: "bg-teal-100 text-teal-500",     unlocked: true  },
  { id: 5, emoji: "🎯", name: "Bullseye",     desc: "Answered 10 challenges correctly",    rarity: "Rare",      color: "bg-blue-100 text-blue-500",     unlocked: true  },
  { id: 6, emoji: "🌙", name: "Night Owl",    desc: "Study after 9 PM three times",        rarity: "Uncommon",  color: "bg-indigo-100 text-indigo-500", unlocked: false },
  { id: 7, emoji: "🌟", name: "Star Student", desc: "Top of leaderboard for a week",       rarity: "Legendary", color: "bg-amber-100 text-amber-500",   unlocked: false },
  { id: 8, emoji: "🚀", name: "Rocket",       desc: "Level up 3 times in one day",         rarity: "Epic",      color: "bg-rose-100 text-rose-500",     unlocked: false },
];

const rarityBadge: Record<string, string> = {
  Common:    "bg-gray-100 text-gray-500",
  Uncommon:  "bg-teal-50 text-teal-700",
  Rare:      "bg-blue-50 text-blue-700",
  Epic:      "bg-violet-50 text-violet-700",
  Legendary: "bg-amber-50 text-amber-700",
};

export function AchievementShelf() {
  const [hovered, setHovered] = useState<number | null>(null);
  const unlocked = badges.filter((b) => b.unlocked).length;

  return (
    <section className="bg-white border border-gray-200 rounded-xl p-5 md:p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-amber-50 rounded-lg">
            <Trophy size={16} className="text-amber-500" strokeWidth={2} />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800">Achievement Shelf</p>
            <p className="text-xs text-gray-400 mt-0.5">{unlocked} unlocked · {badges.length - unlocked} remaining</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-1.5 bg-gray-100 rounded-full w-24 overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full"
              style={{ width: `${(unlocked / badges.length) * 100}%` }}
            />
          </div>
          <span className="text-xs font-medium text-gray-500">
            {Math.round((unlocked / badges.length) * 100)}%
          </span>
        </div>
      </div>

      {/* Badge grid */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
        {badges.map((badge) => (
          <div
            key={badge.id}
            className="relative flex flex-col items-center gap-1.5"
            onMouseEnter={() => setHovered(badge.id)}
            onMouseLeave={() => setHovered(null)}
          >
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center cursor-pointer transition-transform hover:scale-110 ${
                badge.unlocked ? badge.color : "bg-gray-100"
              }`}
            >
              <span className={`text-xl ${!badge.unlocked ? "grayscale opacity-30" : ""}`}>
                {badge.emoji}
              </span>
              {!badge.unlocked && (
                <div className="absolute inset-0 rounded-xl bg-white/70 flex items-center justify-center">
                  <span className="text-gray-400 text-sm">🔒</span>
                </div>
              )}
            </div>

            <span className={`text-[10px] font-medium text-center leading-tight ${badge.unlocked ? "text-gray-700" : "text-gray-400"}`}>
              {badge.name}
            </span>

            {/* Tooltip */}
            <AnimatePresence>
              {hovered === badge.id && (
                <motion.div
                  initial={{ opacity: 0, y: 4, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.95 }}
                  transition={{ duration: 0.12 }}
                  className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-36 bg-gray-900 text-white rounded-xl p-3 shadow-xl z-50 pointer-events-none"
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span>{badge.emoji}</span>
                    <span className="text-xs font-semibold">{badge.name}</span>
                  </div>
                  <p className="text-[10px] text-gray-300 leading-snug mb-1.5">{badge.desc}</p>
                  <span className={`text-[9px] font-medium px-1.5 py-0.5 rounded-full ${rarityBadge[badge.rarity]}`}>
                    {badge.rarity}
                  </span>
                  <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </section>
  );
}
