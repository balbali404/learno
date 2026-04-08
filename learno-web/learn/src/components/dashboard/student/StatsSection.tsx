"use client";

import { BookOpen, Clock, Flame, Zap } from "lucide-react";
import { useStudentDashboardContext } from "./StudentContext";

export function StatsSection() {
  const { allProgress, completedLessons, xp } = useStudentDashboardContext();

  const totalMinutes = allProgress.reduce((sum, lesson) => sum + (lesson.timeSpentMin ?? 0), 0);
  const studyHours = Math.max(0, Number((totalMinutes / 60).toFixed(1)));

  const cards = [
    {
      icon: Flame,
      label: "Day Streak",
      value: `${Math.max(0, xp.currentStreak ?? 0)}`,
      unit: "days",
      color: "#FF8C69",
    },
    {
      icon: Zap,
      label: "XP Earned",
      value: `${Math.max(0, xp.totalXP ?? 0)}`,
      unit: "XP",
      color: "#6FA8DC",
    },
    {
      icon: BookOpen,
      label: "Lessons Done",
      value: `${completedLessons}`,
      unit: "this week",
      color: "#A7C7E7",
    },
    {
      icon: Clock,
      label: "Study Time",
      value: `${studyHours}`,
      unit: "hrs today",
      color: "#8FB8E0",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {cards.map(({ icon: Icon, label, value, unit, color }) => (
        <article
          key={label}
          className="rounded-2xl p-4"
          style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
        >
          <div className="mb-2 flex items-center gap-2">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-xl"
              style={{ background: `${color}22` }}
            >
              <Icon size={16} style={{ color }} />
            </div>
            <span className="text-xs" style={{ color: "#000000" }}>
              {label}
            </span>
          </div>

          <p className="text-xl font-bold" style={{ color: "#2F3A4A" }}>
            {value}
          </p>
          <p className="text-xs" style={{ color: "#000000" }}>
            {unit}
          </p>
        </article>
      ))}
    </div>
  );
}
