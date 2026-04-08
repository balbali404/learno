"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useStoredAuth } from "@/hooks/useStoredAuth";
import { useStudentDashboardContext } from "./StudentContext";

const phrases = [
  "Ready to level up today?",
  "Your brain loves a challenge 🧠",
  "Let's crush today's goals!",
  "Keep the streak alive 🔥",
];

function TypewriterHero() {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [displayed, setDisplayed] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const phrase = phrases[phraseIdx];
    let timeoutId: ReturnType<typeof setTimeout>;

    if (!deleting && displayed.length < phrase.length) {
      timeoutId = setTimeout(() => setDisplayed(phrase.slice(0, displayed.length + 1)), 55);
    } else if (!deleting && displayed.length === phrase.length) {
      timeoutId = setTimeout(() => setDeleting(true), 1800);
    } else if (deleting && displayed.length > 0) {
      timeoutId = setTimeout(() => setDisplayed(displayed.slice(0, -1)), 30);
    } else {
      timeoutId = setTimeout(() => {
        setDeleting(false);
        setPhraseIdx((index) => (index + 1) % phrases.length);
      }, 220);
    }

    return () => clearTimeout(timeoutId);
  }, [deleting, displayed, phraseIdx]);

  return (
    <span>
      {displayed}
      <span className="animate-pulse">|</span>
    </span>
  );
}

export function HeroSection() {
  const { user } = useStoredAuth();
  const { xp } = useStudentDashboardContext();

  const firstName = useMemo(() => {
    const fullName = user?.fullName?.trim();
    if (!fullName) {
      return "Alex";
    }

    return fullName.split(/\s+/)[0] || "Alex";
  }, [user?.fullName]);

  const streak = Math.max(0, xp.currentStreak ?? 0);

  return (
    <section
      className="relative overflow-hidden rounded-3xl p-8"
      style={{ background: "linear-gradient(135deg, #51B8B8, #A7C7E7)" }}
    >
      <div className="relative z-10">
        <p className="mb-1 text-sm text-white/75">Good morning, {firstName} 👋</p>

        <h1 className="min-h-[36px] text-2xl font-bold text-white">
          <TypewriterHero />
        </h1>

        <p className="mt-2 text-sm text-white/80">
          You&apos;re on a {streak}-day streak. Don&apos;t break it!
        </p>

        <Link
          href="/student/lessons"
          className="mt-4 inline-flex rounded-full px-5 py-2.5 text-sm font-semibold text-[#070808] transition-transform hover:scale-105"
          style={{ background: "#FFFFFF" }}
        >
          Continue Learning →
        </Link>
      </div>

      <div
        className="pointer-events-none absolute -right-8 -top-8 h-48 w-48 rounded-full opacity-20"
        style={{ background: "#FFFFFF" }}
      />
      <div
        className="pointer-events-none absolute -right-4 top-16 h-24 w-24 rounded-full opacity-10"
        style={{ background: "#FFFFFF" }}
      />
    </section>
  );
}
