import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  Flame,
  Zap,
  BookOpen,
  Clock,
  Trophy,
  Brain,
  ChevronRight,
  Star,
  TrendingUp,
  CheckCircle,
  Lock,
} from "lucide-react";

// ── Typewriter Hero ──────────────────────────────────────────────────────────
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
    let timeout: ReturnType<typeof setTimeout>;
    if (!deleting && displayed.length < phrase.length) {
      timeout = setTimeout(() => setDisplayed(phrase.slice(0, displayed.length + 1)), 55);
    } else if (!deleting && displayed.length === phrase.length) {
      timeout = setTimeout(() => setDeleting(true), 1800);
    } else if (deleting && displayed.length > 0) {
      timeout = setTimeout(() => setDisplayed(displayed.slice(0, -1)), 30);
    } else if (deleting && displayed.length === 0) {
      setDeleting(false);
      setPhraseIdx((i) => (i + 1) % phrases.length);
    }
    return () => clearTimeout(timeout);
  }, [displayed, deleting, phraseIdx]);

  return (
    <span>
      {displayed}
      <span className="animate-pulse">|</span>
    </span>
  );
}

// ── Mood Check-In ────────────────────────────────────────────────────────────
const moods = ["😴", "😐", "🙂", "😊", "🤩"];
const moodLabels = ["Exhausted", "Meh", "Okay", "Good", "Amazing"];

function MoodCheckIn() {
  const [selected, setSelected] = useState<number | null>(null);
  return (
    <div
      className="rounded-2xl p-4 flex items-center gap-4 flex-wrap"
      style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
    >
      <span className="text-sm font-semibold" style={{ color: "#2F3A4A" }}>
        How are you feeling today?
      </span>
      <div className="flex gap-2">
        {moods.map((m, i) => (
          <button
            key={i}
            onClick={() => setSelected(i)}
            title={moodLabels[i]}
            className="text-xl rounded-full w-9 h-9 flex items-center justify-center transition-all hover:scale-110"
            style={{
              background: selected === i ? "#EAF4FB" : "transparent",
              border: selected === i ? "2px solid #6FA8DC" : "2px solid transparent",
            }}
          >
            {m}
          </button>
        ))}
      </div>
      {selected !== null && (
        <span className="text-xs ml-auto" style={{ color: "#8FB8E0" }}>
          Feeling {moodLabels[selected]} — noted! ✨
        </span>
      )}
    </div>
  );
}

// ── Stats Cards ──────────────────────────────────────────────────────────────
const stats = [
  { icon: Flame, label: "Day Streak", value: "5", unit: "days", color: "#FF8C69" },
  { icon: Zap, label: "XP Earned", value: "340", unit: "XP", color: "#6FA8DC" },
  { icon: BookOpen, label: "Lessons Done", value: "12", unit: "this week", color: "#A7C7E7" },
  { icon: Clock, label: "Study Time", value: "3.5", unit: "hrs today", color: "#8FB8E0" },
];

// ── Lesson Summaries ─────────────────────────────────────────────────────────
const recentLessons = [
  { title: "Photosynthesis Deep Dive", subject: "Biology", progress: 80, emoji: "🌿" },
  { title: "Algebra: Quadratics", subject: "Math", progress: 55, emoji: "📐" },
  { title: "The French Revolution", subject: "History", progress: 100, emoji: "⚔️" },
  { title: "Python Functions", subject: "CS", progress: 30, emoji: "🐍" },
];

// ── Learning Path ────────────────────────────────────────────────────────────
const pathSteps = [
  { title: "Intro to Cells", done: true },
  { title: "Photosynthesis", done: true },
  { title: "Cell Division", done: false, current: true },
  { title: "Genetics", done: false },
  { title: "Evolution", done: false },
];

// ── Daily Brain Challenge ────────────────────────────────────────────────────
const challenge = {
  question: "What is the powerhouse of the cell?",
  options: ["Nucleus", "Mitochondria", "Ribosome", "Golgi Apparatus"],
  answer: 1,
};

function BrainChallenge() {
  const [selected, setSelected] = useState<number | null>(null);
  return (
    <div
      className="rounded-2xl p-5"
      style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
    >
      <div className="flex items-center gap-2 mb-3">
        <Brain size={18} style={{ color: "#51B8B8" }} />
        <span className="text-sm font-bold" style={{ color: "#2F3A4A" }}>
          Daily Brain Challenge
        </span>
        <span
          className="ml-auto text-xs px-2 py-0.5 rounded-full"
          style={{ background: "#EAF4FB", color: "#000000" }}
        >
          +20 XP
        </span>
      </div>
      <p className="text-sm mb-3" style={{ color: "#2F3A4A" }}>
        {challenge.question}
      </p>
      <div className="flex flex-col gap-2">
        {challenge.options.map((opt, i) => {
          const isCorrect = i === challenge.answer;
          const isSelected = selected === i;
          let bg = "#F7FBFF";
          let border = "#D6EAF8";
          if (selected !== null) {
            if (isCorrect) { bg = "#E8F5E9"; border = "#81C784"; }
            else if (isSelected) { bg = "#FDECEA"; border = "#E57373"; }
          }
          return (
            <button
              key={i}
              disabled={selected !== null}
              onClick={() => setSelected(i)}
              className="text-left text-sm px-3 py-2 rounded-xl transition-all"
              style={{ background: bg, border: `1px solid ${border}`, color: "#2F3A4A" }}
            >
              {opt}
            </button>
          );
        })}
      </div>
      {selected !== null && (
        <p className="text-xs mt-3" style={{ color: selected === challenge.answer ? "#388E3C" : "#D32F2F" }}>
          {selected === challenge.answer ? "🎉 Correct! +20 XP added." : "❌ Not quite — the answer is Mitochondria."}
        </p>
      )}
    </div>
  );
}

// ── Smart Attention ──────────────────────────────────────────────────────────
function SmartAttentionCard() {
  return (
    <div
      className="rounded-2xl p-5"
      style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">👁️</span>
        <span className="text-sm font-bold" style={{ color: "#2F3A4A" }}>
          Smart Attention Tracker
        </span>
      </div>
      <p className="text-xs mb-4" style={{ color: "#000000" }}>
        Monitors your focus while studying and suggests breaks at the right moment.
      </p>
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 rounded-full" style={{ background: "#D6EAF8" }}>
          <div className="h-2 rounded-full" style={{ width: "72%", background: "linear-gradient(90deg, #51B8B8, #A7C7E7)" }} />
        </div>
        <span className="text-xs font-semibold" style={{ color: "#000000" }}>72% Focus</span>
      </div>
      <p className="text-xs mt-3" style={{ color: "#000000" }}>
        💡 Take a 5-min break in ~8 minutes to stay sharp.
      </p>
    </div>
  );
}

// ── XP / Level Card ──────────────────────────────────────────────────────────
function XPLevelCard() {
  return (
    <div
      className="rounded-2xl p-5"
      style={{ background: "linear-gradient(135deg, #6FA8DC22, #A7C7E744)", border: "1px solid #C2DFF5" }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #51B8B8, #A7C7E7)" }}
          >
            <Star size={18} fill="white" color="white" />
          </div>
          <div>
            <p className="text-xs font-bold" style={{ color: "#000000" }}>Current Level</p>
            <p className="font-bold" style={{ color: "#2F3A4A" }}>Level 7 — Scholar</p>
          </div>
        </div>
        <span className="text-xs px-2 py-1 rounded-full" style={{ background: "#FFFFFF", color: "#000000", border: "1px solid #C2DFF5" }}>
          340 / 500 XP
        </span>
      </div>
      <div className="w-full h-2.5 rounded-full" style={{ background: "#D6EAF8" }}>
        <div className="h-2.5 rounded-full" style={{ width: "68%", background: "linear-gradient(90deg, #51B8B8, #A7C7E7)" }} />
      </div>
      <p className="text-xs mt-2" style={{ color: "#000000" }}>160 XP to reach Level 8 — Master</p>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export function DashboardPage() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-6 relative z-10">
      {/* Hero */}
      <div
        className="rounded-3xl p-8 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #51B8B8, #A7C7E7)" }}
      >
        <div className="relative z-10">
          <p className="text-white/70 text-sm mb-1">Good morning, Alex 👋</p>
          <h1 className="text-white text-2xl font-bold min-h-[36px]">
            <TypewriterHero />
          </h1>
          <p className="text-white/80 text-sm mt-2">
            You're on a 5-day streak. Don't break it!
          </p>
          <button
            onClick={() => navigate("/lessons")}
            className="mt-4 px-5 py-2.5 rounded-full text-sm font-semibold transition-all hover:scale-105"
            style={{ background: "#FFFFFF", color: "#070808" }}
          >
            Continue Learning →
          </button>
        </div>
        {/* Decorative circles */}
        <div className="absolute -right-8 -top-8 w-48 h-48 rounded-full opacity-20" style={{ background: "#FFFFFF" }} />
        <div className="absolute -right-4 top-16 w-24 h-24 rounded-full opacity-10" style={{ background: "#FFFFFF" }} />
      </div>

      {/* Mood Check-In */}
      <MoodCheckIn />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(({ icon: Icon, label, value, unit, color }) => (
          <div
            key={label}
            className="rounded-2xl p-4"
            style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: `${color}22` }}
              >
                <Icon size={16} style={{ color }} />
              </div>
              <span className="text-xs" style={{ color: "#000000" }}>{label}</span>
            </div>
            <p className="font-bold text-xl" style={{ color: "#2F3A4A" }}>{value}</p>
            <p className="text-xs" style={{ color: "#000000" }}>{unit}</p>
          </div>
        ))}
      </div>

      {/* XP Level Card */}
      <XPLevelCard />

      {/* Grid: Lessons + Challenges */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Lessons */}
        <div
          className="rounded-2xl p-5"
          style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-bold" style={{ color: "#2F3A4A" }}>
              Recent Lessons
            </span>
            <button
              onClick={() => navigate("/lessons")}
              className="flex items-center gap-1 text-xs"
              style={{ color: "#000000" }}
            >
              View all <ChevronRight size={12} />
            </button>
          </div>
          <div className="flex flex-col gap-3">
            {recentLessons.map((l) => (
              <div key={l.title} className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0"
                  style={{ background: "#EAF4FB" }}
                >
                  {l.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate" style={{ color: "#2F3A4A" }}>
                    {l.title}
                  </p>
                  <p className="text-[10px]" style={{ color: "#000000" }}>{l.subject}</p>
                  <div className="mt-1 h-1 rounded-full w-full" style={{ background: "#D6EAF8" }}>
                    <div
                      className="h-1 rounded-full"
                      style={{ width: `${l.progress}%`, background: "#51B8B8" }}
                    />
                  </div>
                </div>
                <span className="text-xs font-semibold shrink-0" style={{ color: "#000000" }}>
                  {l.progress}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Brain Challenge */}
        <BrainChallenge />
      </div>

      {/* Grid: Smart Attention + Learning Path */}
      <div className="grid md:grid-cols-2 gap-6">
        <SmartAttentionCard />

        {/* Learning Path */}
        <div
          className="rounded-2xl p-5"
          style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={16} style={{ color: "#51B8B8" }} />
            <span className="text-sm font-bold" style={{ color: "#2F3A4A" }}>
              Learning Path — Biology
            </span>
          </div>
          <div className="flex flex-col gap-2">
            {pathSteps.map((step, i) => (
              <div key={i} className="flex items-center gap-3">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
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
                    <div className="w-2 h-2 rounded-full" style={{ background: "#51B8B8" }} />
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
                {step.current && (
                  <span
                    className="ml-auto text-[10px] px-2 py-0.5 rounded-full"
                    style={{ background: "#EAF4FB", color: "#51B8B8" }}
                  >
                    In Progress
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Focus Mode Entry Point */}
      <div
        className="rounded-2xl p-6 flex items-center justify-between gap-4"
        style={{ background: "linear-gradient(135deg, #2F3A4A, #3D4F60)", color: "#FFFFFF" }}
      >
        <div>
          <p className="font-bold text-base">Focus Mode 🎯</p>
          <p className="text-sm opacity-70 mt-0.5">
            Block distractions and dive deep into your next lesson.
          </p>
        </div>
        <button
          onClick={() => navigate("/lessons")}
          className="px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all hover:scale-105"
          style={{ background: "#51B8B8", color: "#FFFFFF" }}
        >
          Start Focus
        </button>
      </div>
    </div>
  );
}
