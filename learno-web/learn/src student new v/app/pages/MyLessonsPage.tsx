import { useState } from "react";
import {
  Search,
  Filter,
  BookOpen,
  Clock,
  ChevronLeft,
  Play,
  Eye,
  Brain,
  X,
} from "lucide-react";

const subjects = ["All", "Biology", "Math", "History", "CS", "Physics", "English"];

const lessons = [
  {
    id: 1,
    title: "Photosynthesis Deep Dive",
    subject: "Biology",
    duration: "22 min",
    progress: 80,
    emoji: "🌿",
    description:
      "Explore how plants convert sunlight into energy through the process of photosynthesis. Covers light reactions, the Calvin cycle, and chloroplast structure.",
    tags: ["Biology", "Plants", "Energy"],
    xp: 40,
  },
  {
    id: 2,
    title: "Algebra: Quadratics",
    subject: "Math",
    duration: "18 min",
    progress: 55,
    emoji: "📐",
    description:
      "Master quadratic equations using factoring, the quadratic formula, and completing the square. Includes graphing parabolas.",
    tags: ["Math", "Algebra", "Equations"],
    xp: 35,
  },
  {
    id: 3,
    title: "The French Revolution",
    subject: "History",
    duration: "30 min",
    progress: 100,
    emoji: "⚔️",
    description:
      "A comprehensive look at the causes, key events, and outcomes of the French Revolution, from 1789 to the rise of Napoleon.",
    tags: ["History", "Europe", "Politics"],
    xp: 50,
  },
  {
    id: 4,
    title: "Python Functions",
    subject: "CS",
    duration: "25 min",
    progress: 30,
    emoji: "🐍",
    description:
      "Learn to define, call, and pass arguments to Python functions. Covers scope, return values, and lambda expressions.",
    tags: ["CS", "Python", "Functions"],
    xp: 45,
  },
  {
    id: 5,
    title: "Newton's Laws of Motion",
    subject: "Physics",
    duration: "20 min",
    progress: 0,
    emoji: "🍎",
    description:
      "Understand the three fundamental laws of motion by Isaac Newton and how they explain everyday physical phenomena.",
    tags: ["Physics", "Motion", "Forces"],
    xp: 40,
  },
  {
    id: 6,
    title: "Shakespeare: Hamlet",
    subject: "English",
    duration: "35 min",
    progress: 65,
    emoji: "📖",
    description:
      "Analyze the themes, characters, and literary devices in Shakespeare's Hamlet. Includes discussion of soliloquies and dramatic irony.",
    tags: ["English", "Literature", "Shakespeare"],
    xp: 55,
  },
  {
    id: 7,
    title: "Cell Division & Mitosis",
    subject: "Biology",
    duration: "28 min",
    progress: 0,
    emoji: "🔬",
    description:
      "Understand the stages of mitosis and meiosis, including prophase, metaphase, anaphase, and telophase, and their role in growth and reproduction.",
    tags: ["Biology", "Cells", "DNA"],
    xp: 45,
  },
  {
    id: 8,
    title: "Trigonometry Basics",
    subject: "Math",
    duration: "22 min",
    progress: 20,
    emoji: "📏",
    description:
      "Introduction to sine, cosine, and tangent ratios in right-angled triangles. Includes the unit circle and basic identities.",
    tags: ["Math", "Trigonometry", "Geometry"],
    xp: 40,
  },
];

// ── Focus Mode ──────────────────────────────────────────────────────────────
function FocusMode({
  lesson,
  onExit,
}: {
  lesson: (typeof lessons)[0];
  onExit: () => void;
}) {
  const [focusSec, setFocusSec] = useState(0);
  const [active, setActive] = useState(false);
  const [attentionScore] = useState(87);

  useState(() => {
    let interval: ReturnType<typeof setInterval>;
    if (active) {
      interval = setInterval(() => setFocusSec((s) => s + 1), 1000);
    }
    return () => clearInterval(interval);
  });

  const fmt = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 px-6"
      style={{ background: "#0D1B2A" }}
    >
      <button
        onClick={onExit}
        className="absolute top-6 right-6 flex items-center gap-2 text-sm px-4 py-2 rounded-full"
        style={{ background: "#1E2D3D", color: "#8FB8E0" }}
      >
        <X size={14} /> Exit Focus
      </button>

      <div className="text-4xl">{lesson.emoji}</div>
      <h2 className="text-white text-2xl font-bold text-center">{lesson.title}</h2>
      <p style={{ color: "#6FA8DC" }} className="text-sm text-center max-w-sm">
        {lesson.description}
      </p>

      {/* Timer */}
      <div
        className="text-6xl font-mono font-bold"
        style={{ color: active ? "#6FA8DC" : "#3D5166" }}
      >
        {fmt(focusSec)}
      </div>

      <button
        onClick={() => setActive(!active)}
        className="px-8 py-3 rounded-full font-semibold text-sm transition-all hover:scale-105"
        style={{ background: "#6FA8DC", color: "#FFFFFF" }}
      >
        {active ? "⏸ Pause" : "▶ Start Focus Timer"}
      </button>

      {/* Attention */}
      <div
        className="rounded-2xl p-4 w-full max-w-sm"
        style={{ background: "#1E2D3D", border: "1px solid #2A3F55" }}
      >
        <div className="flex items-center gap-2 mb-2">
          <Eye size={14} style={{ color: "#6FA8DC" }} />
          <span className="text-xs font-semibold" style={{ color: "#8FB8E0" }}>
            Smart Attention Tracker
          </span>
        </div>
        <div className="h-2 rounded-full" style={{ background: "#2A3F55" }}>
          <div
            className="h-2 rounded-full"
            style={{ width: `${attentionScore}%`, background: "#6FA8DC" }}
          />
        </div>
        <p className="text-xs mt-2" style={{ color: "#6FA8DC" }}>
          {attentionScore}% focus — great job! 💡
        </p>
      </div>
    </div>
  );
}

// ── Lesson Detail ────────────────────────────────────────────────────────────
function LessonDetail({
  lesson,
  onClose,
  onFocus,
}: {
  lesson: (typeof lessons)[0];
  onClose: () => void;
  onFocus: () => void;
}) {
  return (
    <div
      className="rounded-2xl p-6"
      style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
    >
      <button
        onClick={onClose}
        className="flex items-center gap-1 text-xs mb-4 hover:opacity-70"
        style={{ color: "#000000" }}
      >
        <ChevronLeft size={14} /> Back to lessons
      </button>
      <div className="flex items-center gap-4 mb-4">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl"
          style={{ background: "#EAF4FB" }}
        >
          {lesson.emoji}
        </div>
        <div>
          <h2 className="font-bold text-base" style={{ color: "#2F3A4A" }}>
            {lesson.title}
          </h2>
          <p className="text-xs" style={{ color: "#000000" }}>
            {lesson.subject} • {lesson.duration}
          </p>
        </div>
        <span
          className="ml-auto text-xs px-2 py-0.5 rounded-full"
          style={{ background: "#EAF4FB", color: "#000000" }}
        >
          +{lesson.xp} XP
        </span>
      </div>

      <p className="text-sm mb-4" style={{ color: "#2F3A4A" }}>
        {lesson.description}
      </p>

      {/* Progress */}
      <div className="mb-4">
        <div className="flex justify-between text-xs mb-1" style={{ color: "#000000" }}>
          <span>Progress</span>
          <span>{lesson.progress}%</span>
        </div>
        <div className="h-2 rounded-full" style={{ background: "#D6EAF8" }}>
          <div
            className="h-2 rounded-full"
            style={{ width: `${lesson.progress}%`, background: "#51B8B8" }}
          />
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-5">
        {lesson.tags.map((tag) => (
          <span
            key={tag}
            className="text-xs px-2.5 py-0.5 rounded-full"
            style={{ background: "#EAF4FB", color: "#000000" }}
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="flex gap-3">
        <button
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all hover:scale-105"
          style={{ background: "#51B8B8", color: "#FFFFFF" }}
        >
          <Play size={14} /> Continue Lesson
        </button>
        <button
          onClick={onFocus}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:scale-105"
          style={{ background: "#EAF4FB", color: "#51B8B8", border: "1px solid #C2DFF5" }}
        >
          <Brain size={14} /> Focus Mode
        </button>
      </div>
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────
export function MyLessonsPage() {
  const [activeSubject, setActiveSubject] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedLesson, setSelectedLesson] = useState<(typeof lessons)[0] | null>(null);
  const [focusLesson, setFocusLesson] = useState<(typeof lessons)[0] | null>(null);

  const filtered = lessons.filter((l) => {
    const matchSub = activeSubject === "All" || l.subject === activeSubject;
    const matchSearch =
      l.title.toLowerCase().includes(search.toLowerCase()) ||
      l.subject.toLowerCase().includes(search.toLowerCase());
    return matchSub && matchSearch;
  });

  if (focusLesson) {
    return <FocusMode lesson={focusLesson} onExit={() => setFocusLesson(null)} />;
  }

  return (
    <div className="flex flex-col gap-6 relative z-10">
      {/* Header */}
      <div>
        <h1 className="font-bold text-2xl" style={{ color: "#2F3A4A" }}>
          My Lessons 📚
        </h1>
        <p className="text-sm mt-1" style={{ color: "#000000" }}>
          {lessons.length} lessons • {lessons.filter((l) => l.progress === 100).length} completed
        </p>
      </div>

      {/* Search + Filter */}
      <div className="flex gap-3 flex-wrap">
        <div
          className="flex items-center gap-2 flex-1 min-w-48 rounded-xl px-3 py-2.5"
          style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
        >
          <Search size={15} style={{ color: "#000000" }} />
          <input
            className="flex-1 text-sm bg-transparent outline-none"
            style={{ color: "#2F3A4A" }}
            placeholder="Search lessons..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div
          className="flex items-center gap-2 px-3 py-2.5 rounded-xl"
          style={{ background: "#FFFFFF", border: "1px solid #D6EAF8", color: "#000000" }}
        >
          <Filter size={15} />
          <span className="text-sm">Filter</span>
        </div>
      </div>

      {/* Subject Filters */}
      <div className="flex gap-2 flex-wrap">
        {subjects.map((s) => (
          <button
            key={s}
            onClick={() => setActiveSubject(s)}
            className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
            style={{
              background: activeSubject === s ? "#51B8B8" : "#FFFFFF",
              color: activeSubject === s ? "#FFFFFF" : "#000000",
              border: `1px solid ${activeSubject === s ? "#6FA8DC" : "#D6EAF8"}`,
            }}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Detail Panel or Grid */}
      {selectedLesson ? (
        <LessonDetail
          lesson={selectedLesson}
          onClose={() => setSelectedLesson(null)}
          onFocus={() => setFocusLesson(selectedLesson)}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((lesson) => (
            <button
              key={lesson.id}
              onClick={() => setSelectedLesson(lesson)}
              className="text-left rounded-2xl p-4 transition-all hover:scale-[1.02] hover:shadow-md"
              style={{ background: "#FFFFFF", border: "1px solid #D6EAF8" }}
            >
              <div className="flex items-start gap-3 mb-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                  style={{ background: "#EAF4FB" }}
                >
                  {lesson.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold truncate" style={{ color: "#2F3A4A" }}>
                    {lesson.title}
                  </p>
                  <p className="text-[10px]" style={{ color: "#000000" }}>
                    {lesson.subject}
                  </p>
                </div>
                <span className="text-[10px]" style={{ color: "#000000" }}>
                  +{lesson.xp} XP
                </span>
              </div>

              {/* Progress bar */}
              <div className="h-1.5 rounded-full mb-2" style={{ background: "#D6EAF8" }}>
                <div
                  className="h-1.5 rounded-full"
                  style={{ width: `${lesson.progress}%`, background: "#51B8B8" }}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <Clock size={10} style={{ color: "#000000" }} />
                  <span className="text-[10px]" style={{ color: "#000000" }}>
                    {lesson.duration}
                  </span>
                </div>
                <span
                  className="text-[10px] font-semibold"
                  style={{
                    color:
                      lesson.progress === 100
                        ? "#51B8B8"
                        : lesson.progress > 0
                        ? "#000000"
                        : "#7E7E7E",
                  }}
                >
                  {lesson.progress === 100
                    ? "✓ Done"
                    : lesson.progress > 0
                    ? `${lesson.progress}%`
                    : "Not started"}
                </span>
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <div
              className="col-span-full text-center py-16"
              style={{ color: "#51B8B8" }}
            >
              <BookOpen size={32} className="mx-auto mb-3 opacity-50" />
              <p className="text-sm">No lessons found.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
