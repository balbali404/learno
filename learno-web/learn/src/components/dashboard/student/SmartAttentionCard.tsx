"use client";

import { useStudentDashboardContext } from "./StudentContext";

export function SmartAttentionCard() {
  const { engagementOverview } = useStudentDashboardContext();

  const focusScore = Math.max(0, Math.min(100, Math.round(engagementOverview.averageConcentration ?? 72)));

  return (
    <section
      className="rounded-2xl p-5"
      style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
    >
      <div className="mb-2 flex items-center gap-2">
        <span className="text-lg">👁️</span>
        <span className="text-sm font-bold" style={{ color: "#2F3A4A" }}>
          Smart Attention Tracker
        </span>
      </div>

      <p className="mb-4 text-xs" style={{ color: "#000000" }}>
        Monitors your focus while studying and suggests breaks at the right moment.
      </p>

      <div className="flex items-center gap-3">
        <div className="h-2 flex-1 rounded-full" style={{ background: "#D6EAF8" }}>
          <div
            className="h-2 rounded-full"
            style={{
              width: `${focusScore}%`,
              background: "linear-gradient(90deg, #51B8B8, #A7C7E7)",
            }}
          />
        </div>
        <span className="text-xs font-semibold" style={{ color: "#000000" }}>
          {focusScore}% Focus
        </span>
      </div>

      <p className="mt-3 text-xs" style={{ color: "#000000" }}>
        💡 Take a short break in a few minutes to stay sharp.
      </p>
    </section>
  );
}
