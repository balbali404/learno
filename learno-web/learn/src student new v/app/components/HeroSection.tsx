import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { PlayCircle, ArrowRight } from "lucide-react";

const typewriterLines = [
  { text: "crush Biology today!", emoji: "🌿" },
  { text: "master Algebra next!", emoji: "🔢" },
  { text: "explore History!",     emoji: "📜" },
  { text: "ace your next quiz!",  emoji: "🎯" },
];

function TypewriterText() {
  const [lineIdx, setLineIdx]   = useState(0);
  const [displayed, setDisplayed] = useState("");
  const [phase, setPhase]       = useState<"typing" | "pause" | "erasing">("typing");

  const current = typewriterLines[lineIdx];
  const full    = `Let's ${current.text}`;

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    if (phase === "typing") {
      if (displayed.length < full.length) {
        timeout = setTimeout(() => setDisplayed(full.slice(0, displayed.length + 1)), 55);
      } else {
        timeout = setTimeout(() => setPhase("pause"), 1800);
      }
    } else if (phase === "pause") {
      timeout = setTimeout(() => setPhase("erasing"), 400);
    } else if (phase === "erasing") {
      if (displayed.length > 0) {
        timeout = setTimeout(() => setDisplayed(displayed.slice(0, -1)), 28);
      } else {
        setLineIdx((i) => (i + 1) % typewriterLines.length);
        setPhase("typing");
      }
    }
    return () => clearTimeout(timeout);
  }, [displayed, phase, full]);

  return (
    <span className="inline-flex items-center gap-1" style={{ color: "#6FA8DC" }}>
      {displayed}
      <motion.span
        animate={{ opacity: [1, 0, 1] }}
        transition={{ duration: 0.8, repeat: Infinity }}
        className="inline-block w-0.5 h-5 rounded-full ml-0.5 align-middle"
        style={{ background: "#A7C7E7" }}
      />
    </span>
  );
}

export function HeroSection() {
  return (
    <div
      className="w-full rounded-xl p-6 md:p-8"
      style={{ background: "#ffffff", border: "1px solid #D6EAF8" }}
    >
      <div className="max-w-xl">
        {/* Status pill */}
        <div
          className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full mb-4"
          style={{ background: "#EAF4FB", border: "1px solid #D6EAF8", color: "#6FA8DC" }}
        >
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#8FB8E0" }} />
          Ready to learn something great?
        </div>

        {/* Heading */}
        <h1 className="mb-1" style={{ fontSize: "1.75rem", fontWeight: 700, lineHeight: 1.25, color: "#2F3A4A" }}>
          Welcome back, Alex 👋
        </h1>

        {/* Typewriter */}
        <p className="mb-2 min-h-[1.75rem]" style={{ fontSize: "1.1rem", fontWeight: 600, color: "#2F3A4A" }}>
          <TypewriterText />
        </p>

        <p className="text-sm mb-5" style={{ color: "#8FB8E0" }}>
          You're 75% through your Biology lesson. Let's finish strong!
        </p>

        {/* CTAs */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            className="flex items-center gap-2 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-opacity hover:opacity-90"
            style={{ background: "linear-gradient(135deg, #A7C7E7, #6FA8DC)" }}
          >
            <PlayCircle size={16} fill="currentColor" className="opacity-80" />
            Continue Lesson
          </button>
          <button
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors hover:opacity-80"
            style={{ background: "#ffffff", border: "1px solid #D6EAF8", color: "#2F3A4A" }}
          >
            View Summaries
            <ArrowRight size={15} style={{ color: "#A7C7E7" }} />
          </button>
        </div>
      </div>
    </div>
  );
}
