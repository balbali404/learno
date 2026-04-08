"use client";

import Link from "next/link";

export function FocusModeCard() {
  return (
    <section
      className="flex items-center justify-between gap-4 rounded-2xl p-6"
      style={{ background: "linear-gradient(135deg, #2F3A4A, #3D4F60)", color: "#FFFFFF" }}
    >
      <div>
        <p className="text-base font-bold">Focus Mode 🎯</p>
        <p className="mt-0.5 text-sm opacity-70">
          Block distractions and dive deep into your next lesson.
        </p>
      </div>

      <Link
        href="/student/focus"
        className="whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-105"
        style={{ background: "#51B8B8" }}
      >
        Start Focus
      </Link>
    </section>
  );
}
