"use client";

import { Star } from "lucide-react";
import { useStudentDashboardContext } from "./StudentContext";

export function XPLevelCard() {
  const { xp } = useStudentDashboardContext();

  const level = Math.max(1, xp.currentLevel ?? 1);
  const currentXP = Math.max(0, xp.totalXP ?? 0);
  const xpToNextLevel = Math.max(0, xp.xpToNextLevel ?? 120);
  const nextLevelXP = currentXP + xpToNextLevel;
  const progress = nextLevelXP > 0 ? Math.round((currentXP / nextLevelXP) * 100) : 0;

  return (
    <section
      className="rounded-2xl p-5"
      style={{
        background: "linear-gradient(135deg, #6FA8DC22, #A7C7E744)",
        border: "1px solid #C2DFF5",
      }}
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-full"
            style={{ background: "linear-gradient(135deg, #51B8B8, #A7C7E7)" }}
          >
            <Star size={18} fill="white" color="white" />
          </div>

          <div>
            <p className="text-xs font-bold" style={{ color: "#000000" }}>
              Current Level
            </p>
            <p className="font-bold" style={{ color: "#2F3A4A" }}>
              Level {level} — Scholar
            </p>
          </div>
        </div>

        <span
          className="rounded-full px-2 py-1 text-xs"
          style={{ background: "#FFFFFF", color: "#000000", border: "1px solid #C2DFF5" }}
        >
          {currentXP} / {nextLevelXP} XP
        </span>
      </div>

      <div className="h-2.5 w-full rounded-full" style={{ background: "#D6EAF8" }}>
        <div
          className="h-2.5 rounded-full"
          style={{
            width: `${Math.max(0, Math.min(100, progress))}%`,
            background: "linear-gradient(90deg, #51B8B8, #A7C7E7)",
          }}
        />
      </div>

      <p className="mt-2 text-xs" style={{ color: "#000000" }}>
        {xpToNextLevel} XP to reach Level {level + 1} — Master
      </p>
    </section>
  );
}
