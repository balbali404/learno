import Link from 'next/link';
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { PlayCircle, ArrowRight } from "lucide-react";
import { useRealtimeDashboard } from "@/components/dashboard/shared/RealtimeDashboardProvider";
import { formatBadgeCount } from "@/lib/dashboard/format";
import { useStoredAuth } from '@/hooks/useStoredAuth';
import { useStudentDashboardContext } from './StudentContext';

const typewriterLines = [
  { text: "crush Biology today!", emoji: "🌿" },
  { text: "master Algebra next!", emoji: "🔢" },
  { text: "explore History!", emoji: "📜" },
  { text: "ace your next quiz!", emoji: "🎯" },
];

function TypewriterText() {
  const [lineIdx, setLineIdx] = useState(0);
  const [displayed, setDisplayed] = useState("");
  const [phase, setPhase] = useState<"typing" | "pause" | "erasing">("typing");

  const current = typewriterLines[lineIdx];
  const full = `Let's ${current.text}`;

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
    <span className="text-blue-600 inline-flex items-center gap-1">
      {displayed}
      <motion.span
        animate={{ opacity: [1, 0, 1] }}
        transition={{ duration: 0.8, repeat: Infinity }}
        className="inline-block w-0.5 h-5 bg-blue-400 rounded-full ml-0.5 align-middle"
      />
    </span>
  );
}

export function HeroSection() {
  const { studentStats } = useRealtimeDashboard();
  const { user } = useStoredAuth();
  const { recentProgress } = useStudentDashboardContext();

  const firstName = user?.fullName?.split(' ')[0] ?? 'Student';
  const continueLesson = recentProgress[0]?.lesson;
  const continueHref = continueLesson ? '/student/lessons' : '/student/lessons';

  return (
    <div className="w-full bg-white border border-gray-200 rounded-xl p-6 md:p-8">
      <div className="max-w-xl">
        {/* Status pill */}
        <div className="inline-flex items-center gap-1.5 bg-green-50 border border-green-200 text-green-700 text-xs font-medium px-3 py-1 rounded-full mb-4">
          <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
          {formatBadgeCount(studentStats.inProgressLessons, 999)} lessons ready to continue
        </div>

        {/* Heading */}
        <h1 className="text-gray-900 mb-1" style={{ fontSize: "1.75rem", fontWeight: 700, lineHeight: 1.25 }}>
          Welcome back, {firstName} 👋
        </h1>

        {/* Typewriter */}
        <p className="text-gray-700 mb-2 min-h-[1.75rem]" style={{ fontSize: "1.1rem", fontWeight: 600 }}>
          <TypewriterText />
        </p>

        <p className="text-sm text-gray-500 mb-5">
          You have {formatBadgeCount(studentStats.lessonCount, 999)} total lessons and {formatBadgeCount(studentStats.inProgressLessons, 999)} currently in progress.
        </p>

        {/* Achievement */}
        <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg mb-5">
          <span className="text-base">🏆</span>
          <div>
            <p className="text-[10px] font-semibold text-amber-600 uppercase tracking-wider">New achievement!</p>
            <p className="text-xs font-medium text-gray-700">{formatBadgeCount(studentStats.achievementsCount, 999)} achievements unlocked</p>
          </div>
        </div>

        {/* CTAs */}
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={continueHref}
            className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
          >
            <PlayCircle size={16} fill="currentColor" className="opacity-80" />
            {continueLesson ? `Continue ${continueLesson.title}` : 'Continue Lesson'}
          </Link>
          <Link href="/student/lessons" className="flex items-center gap-2 bg-white border border-gray-200 hover:border-gray-300 text-gray-700 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors">
            View Summaries
            <ArrowRight size={15} className="text-gray-400" />
          </Link>
        </div>
      </div>
    </div>
  );
}
