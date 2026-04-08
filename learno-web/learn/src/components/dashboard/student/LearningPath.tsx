"use client";

import { CheckCircle, Lock, TrendingUp } from "lucide-react";
import { useMemo } from "react";
import { useStudentDashboardContext } from "./StudentContext";

interface PathStep {
  title: string;
  done: boolean;
  current?: boolean;
}

function buildPath(progressTitles: string[]): PathStep[] {
  if (progressTitles.length >= 5) {
    return [
      { title: progressTitles[0], done: true },
      { title: progressTitles[1], done: true },
      { title: progressTitles[2], done: false, current: true },
      { title: progressTitles[3], done: false },
      { title: progressTitles[4], done: false },
    ];
  }

  return [
    { title: "Intro to Cells", done: true },
    { title: "Photosynthesis", done: true },
    { title: "Cell Division", done: false, current: true },
    { title: "Genetics", done: false },
    { title: "Evolution", done: false },
  ];
}

export function LearningPath() {
  const { allProgress } = useStudentDashboardContext();

  const pathSteps = useMemo(() => {
    const titles = allProgress
      .map((item) => item.lesson?.title)
      .filter((value): value is string => Boolean(value));

    return buildPath(Array.from(new Set(titles)));
  }, [allProgress]);

  return (
    <section
      className="rounded-2xl p-5"
      style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
    >
      <div className="mb-4 flex items-center gap-2">
        <TrendingUp size={16} style={{ color: "#51B8B8" }} />
        <span className="text-sm font-bold" style={{ color: "#2F3A4A" }}>
          Learning Path — Biology
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {pathSteps.map((step, index) => (
          <div key={step.title + index} className="flex items-center gap-3">
            <div
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
              style={{
                background: step.done
                  ? "#51B8B8"
                  : step.current
                    ? "#EAF4FB"
                    : "#F7FBFF",
                border: step.current ? "2px solid #51B8B8" : "2px solid #D6EAF8",
              }}
            >
              {step.done ? (
                <CheckCircle size={14} color="white" />
              ) : step.current ? (
                <div className="h-2 w-2 rounded-full" style={{ background: "#51B8B8" }} />
              ) : (
                <Lock size={10} style={{ color: "#C2DFF5" }} />
              )}
            </div>

            <span
              className="text-xs"
              style={{
                color: step.done ? "#51B8B8" : step.current ? "#2F3A4A" : "#C2DFF5",
                fontWeight: step.current ? 600 : 400,
                textDecoration: step.done ? "line-through" : "none",
              }}
            >
              {step.title}
            </span>

            {step.current ? (
              <span
                className="ml-auto rounded-full px-2 py-0.5 text-[10px]"
                style={{ background: "#EAF4FB", color: "#51B8B8" }}
              >
                In Progress
              </span>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}
