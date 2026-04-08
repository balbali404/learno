"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useStudentDashboardContext } from "./StudentContext";

const subjectEmoji: Record<string, string> = {
  biology: "🌿",
  mathematics: "📐",
  math: "📐",
  history: "⚔️",
  cs: "🐍",
  physics: "⚡",
  english: "📖",
};

export function LessonSummaries() {
  const { recentProgress } = useStudentDashboardContext();

  const lessons = recentProgress
    .filter((entry) => entry.lesson)
    .slice(0, 4)
    .map((entry) => {
      const lesson = entry.lesson;
      const subject = lesson?.subject?.name ?? "General";
      const emoji = subjectEmoji[subject.toLowerCase()] ?? "📘";

      return {
        id: entry.id,
        title: lesson?.title ?? "Untitled lesson",
        subject,
        progress: Math.max(0, Math.min(100, entry.progressPercent ?? 0)),
        emoji,
      };
    });

  return (
    <section
      className="rounded-2xl p-5"
      style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
    >
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-bold" style={{ color: "#2F3A4A" }}>
          Recent Lessons
        </span>

        <Link
          href="/student/lessons"
          className="flex items-center gap-1 text-xs"
          style={{ color: "#000000" }}
        >
          View all <ChevronRight size={12} />
        </Link>
      </div>

      <div className="flex flex-col gap-3">
        {lessons.length > 0 ? (
          lessons.map((lesson) => (
            <div key={lesson.id} className="flex items-center gap-3">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base"
                style={{ background: "#EAF4FB" }}
              >
                {lesson.emoji}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold" style={{ color: "#2F3A4A" }}>
                  {lesson.title}
                </p>
                <p className="text-[10px]" style={{ color: "#000000" }}>
                  {lesson.subject}
                </p>

                <div className="mt-1 h-1 w-full rounded-full" style={{ background: "#D6EAF8" }}>
                  <div
                    className="h-1 rounded-full"
                    style={{ width: `${lesson.progress}%`, background: "#51B8B8" }}
                  />
                </div>
              </div>

              <span className="shrink-0 text-xs font-semibold" style={{ color: "#000000" }}>
                {lesson.progress}%
              </span>
            </div>
          ))
        ) : (
          <div className="rounded-xl p-6 text-center text-xs" style={{ color: "#8FB8E0" }}>
            No lessons yet.
          </div>
        )}
      </div>
    </section>
  );
}
