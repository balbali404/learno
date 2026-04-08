import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft, Brain, Target, BookOpen, Clock, Star,
  ChevronRight, Play, CheckCircle2, Circle,
  Sparkles, Volume2, VolumeX, Maximize2, Minimize2,
  Zap, FileText
} from "lucide-react";
import { Lesson, Chapter, LessonBlock } from "../../data/lessonsData";
import { AttentionTracker } from "./AttentionTracker";

interface LessonDetailProps {
  lesson: Lesson;
  onBack: () => void;
}

function BlockRenderer({ block }: { block: LessonBlock }) {
  const diagramColors: Record<string, { bg: string; accent: string; connector: string }> = {
    teal:   { bg: "bg-[#EAF4FB] border-[#D6EAF8]", accent: "bg-[#6FA8DC] text-white",   connector: "bg-[#D6EAF8]" },
    blue:   { bg: "bg-[#EAF4FB] border-[#D6EAF8]", accent: "bg-[#8FB8E0] text-white",   connector: "bg-[#D6EAF8]" },
    purple: { bg: "bg-[#EAF4FB] border-[#C2DFF5]", accent: "bg-[#6FA8DC] text-white",   connector: "bg-[#C2DFF5]" },
    orange: { bg: "bg-[#EAF4FB] border-[#D6EAF8]", accent: "bg-[#8FB8E0] text-white",   connector: "bg-[#D6EAF8]" },
    green:  { bg: "bg-[#EAF4FB] border-[#D6EAF8]", accent: "bg-[#6FA8DC] text-white",   connector: "bg-[#D6EAF8]" },
    rose:   { bg: "bg-[#EAF4FB] border-[#C2DFF5]", accent: "bg-[#A7C7E7] text-white",   connector: "bg-[#C2DFF5]" },
  };

  const calloutColors: Record<string, { bg: string; border: string; icon: string; title: string; text: string }> = {
    sky:    { bg: "bg-[#EAF4FB]",  border: "border-[#8FB8E0]",  icon: "text-[#6FA8DC]",  title: "text-[#2F3A4A]", text: "text-[#4A8CC0]" },
    amber:  { bg: "bg-[#EAF4FB]",  border: "border-[#A7C7E7]",  icon: "text-[#8FB8E0]",  title: "text-[#2F3A4A]", text: "text-[#6FA8DC]" },
    teal:   { bg: "bg-[#EAF4FB]",  border: "border-[#8FB8E0]",  icon: "text-[#6FA8DC]",  title: "text-[#2F3A4A]", text: "text-[#4A8CC0]" },
    violet: { bg: "bg-[#EAF4FB]",  border: "border-[#C2DFF5]",  icon: "text-[#8FB8E0]",  title: "text-[#2F3A4A]", text: "text-[#6FA8DC]" },
    purple: { bg: "bg-[#EAF4FB]",  border: "border-[#C2DFF5]",  icon: "text-[#8FB8E0]",  title: "text-[#2F3A4A]", text: "text-[#6FA8DC]" },
    orange: { bg: "bg-[#EAF4FB]",  border: "border-[#D6EAF8]",  icon: "text-[#8FB8E0]",  title: "text-[#2F3A4A]", text: "text-[#6FA8DC]" },
    pink:   { bg: "bg-[#EAF4FB]",  border: "border-[#C2DFF5]",  icon: "text-[#A7C7E7]",  title: "text-[#2F3A4A]", text: "text-[#6FA8DC]" },
    green:  { bg: "bg-[#EAF4FB]",  border: "border-[#8FB8E0]",  icon: "text-[#6FA8DC]",  title: "text-[#2F3A4A]", text: "text-[#4A8CC0]" },
    rose:   { bg: "bg-[#EAF4FB]",  border: "border-[#C2DFF5]",  icon: "text-[#A7C7E7]",  title: "text-[#2F3A4A]", text: "text-[#8FB8E0]" },
  };

  switch (block.type) {
    case "heading":
      return (
        <h3 className="text-xl font-semibold mt-6 mb-3 flex items-center gap-2" style={{ color: "#2F3A4A" }}>
          <span className="w-0.5 h-5 rounded-full inline-block shrink-0" style={{ background: "#6FA8DC" }} />
          {block.text}
        </h3>
      );
    case "paragraph":
      return <p className="text-sm leading-relaxed my-3" style={{ color: "#4A6580" }}>{block.text}</p>;
    case "list":
      return (
        <ul className="my-4 space-y-2">
          {block.items.map((item, i) => (
            <li key={i} className="flex items-start gap-3 text-sm" style={{ color: "#4A6580" }}>
              <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "#8FB8E0" }} />
              {item}
            </li>
          ))}
        </ul>
      );
    case "callout": {
      const c = calloutColors[block.color] || calloutColors.sky;
      return (
        <div className={`${c.bg} border-l-4 ${c.border} rounded-r-2xl p-4 my-4 flex items-start gap-3`}>
          <span className="text-2xl">{block.icon}</span>
          <div>
            <p className={`text-sm font-black ${c.title} mb-1`}>{block.title}</p>
            <p className={`text-sm font-semibold ${c.text}`}>{block.text}</p>
          </div>
        </div>
      );
    }
    case "keyterm":
      return (
        <div className="rounded-xl p-4 my-3 border" style={{ background: "#EAF4FB", borderColor: "#D6EAF8" }}>
          <div className="flex items-start gap-3">
            <div className="p-1.5 rounded-lg shrink-0 mt-0.5" style={{ background: "#D6EAF8" }}>
              <BookOpen size={13} style={{ color: "#6FA8DC" }} strokeWidth={2} />
            </div>
            <div>
              <span className="text-sm font-semibold" style={{ color: "#2F3A4A" }}>{block.term}</span>
              <p className="text-sm mt-0.5" style={{ color: "#8FB8E0" }}>{block.definition}</p>
            </div>
          </div>
        </div>
      );
    case "diagram": {
      const d = diagramColors[block.color] || diagramColors.blue;
      return (
        <div className={`${d.bg} border rounded-2xl p-5 my-5`}>
          <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest mb-4">{block.label}</p>
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {block.nodes.map((node, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className={`${d.accent} px-4 py-2.5 rounded-2xl text-[13px] font-black text-center shadow-sm whitespace-pre-line`}>
                  {node}
                </div>
                {i < block.nodes.length - 1 && (
                  <ChevronRight size={16} className="text-slate-400 shrink-0" strokeWidth={2.5} />
                )}
              </div>
            ))}
          </div>
        </div>
      );
    }
    default:
      return null;
  }
}

export function LessonDetail({ lesson, onBack }: LessonDetailProps) {
  const [activeChapter, setActiveChapter] = useState(0);
  const [focusMode, setFocusMode] = useState(false);
  const [showAttentionSetup, setShowAttentionSetup] = useState(false);
  const [attentionActive, setAttentionActive] = useState(false);
  const [ambientSound, setAmbientSound] = useState(false);
  const [readTime, setReadTime] = useState(0);
  const [fullContent, setFullContent] = useState(false);
  const [showCameraPrompt, setShowCameraPrompt] = useState(true);
  const contentRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const chapter: Chapter = lesson.chapters[activeChapter];
  const completedCount = lesson.chapters.filter((c) => c.completed).length;

  useEffect(() => {
    timerRef.current = setInterval(() => setReadTime((t) => t + 1), 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    setFullContent(false);
  }, [activeChapter]);

  const formatReadTime = (sec: number) =>
    sec < 60 ? `${sec}s` : `${Math.floor(sec / 60)}m ${sec % 60}s`;

  const difficultyColors = {
    Beginner: "bg-teal-100 text-teal-700 border-teal-200",
    Intermediate: "bg-amber-100 text-amber-700 border-amber-200",
    Advanced: "bg-rose-100 text-rose-700 border-rose-200",
  };

  return (
    <div className="relative flex flex-col h-full min-h-screen">
      {/* ── Focus mode overlay ── */}
      <AnimatePresence>
        {focusMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 pointer-events-none"
            style={{ background: "rgba(8,20,45,0.82)", backdropFilter: "blur(12px) saturate(60%)" }}
          />
        )}
      </AnimatePresence>

      {/* ── Camera prompt banner ── */}
      <AnimatePresence>
        {showCameraPrompt && !attentionActive && !showAttentionSetup && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`relative z-50 mx-0 mb-0 ${focusMode ? "z-50" : ""}`}
          >
            <div className="bg-gradient-to-r from-[#8FB8E0] to-[#6FA8DC] px-6 py-3 flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="p-2 bg-white/20 rounded-xl shrink-0">
                  <Brain size={18} className="text-white" strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-white font-black text-sm leading-none">Enable Smart Attention Tracking?</p>
                  <p className="text-white/80 text-xs font-semibold mt-0.5">Camera tracks if you're looking at screen. No data saved. Ever.</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setShowCameraPrompt(false)}
                  className="text-white/60 hover:text-white text-xs font-bold px-3 py-1.5 rounded-xl transition-colors"
                >
                  Skip
                </button>
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => { setShowAttentionSetup(true); setShowCameraPrompt(false); }}
                  className="flex items-center gap-2 bg-white font-black text-sm px-4 py-2 rounded-xl shadow-lg hover:shadow-xl transition-all"
                  style={{ color: "#4A8CC0" }}
                >
                  <span className="text-base">📷</span> Enable Camera
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Attention Tracker Modal/PiP ── */}
      <AnimatePresence>
        {showAttentionSetup && (
          <AttentionTracker
            onClose={() => {
              setShowAttentionSetup(false);
              setAttentionActive(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* ── Main Layout ── */}
      <div className={`relative flex flex-1 ${focusMode ? "z-50" : "z-10"}`}>
        {/* LEFT: Chapter Nav */}
        <aside
          className={`hidden lg:flex flex-col w-72 shrink-0 border-r transition-all duration-300 ${
            focusMode
              ? "bg-slate-900/95 border-slate-700 backdrop-blur-xl"
              : "bg-white/60 backdrop-blur-xl border-[#D6EAF8]/60"
          }`}
        >
          {/* Back + title */}
          <div className={`p-5 border-b ${focusMode ? "border-slate-700/60" : "border-[#D6EAF8]/40"}`}>
            <button
              onClick={onBack}
              className={`flex items-center gap-2 text-sm font-bold mb-4 transition-colors ${
                focusMode ? "text-slate-400 hover:text-white" : "text-slate-500 hover:text-[#6FA8DC]"
              }`}
            >
              <ArrowLeft size={16} strokeWidth={2.5} />
              Back to Lessons
            </button>
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-black border mb-3 bg-gradient-to-r ${lesson.gradient} text-white border-transparent shadow-sm`}>
              <span>{lesson.emoji}</span>
              {lesson.subject}
            </div>
            <h2 className={`font-black leading-snug ${focusMode ? "text-white" : "text-slate-800"}`}>
              {lesson.title}
            </h2>
            {/* Progress */}
            <div className="mt-3">
              <div className="flex justify-between mb-1.5">
                <span className={`text-[10px] font-black uppercase tracking-wider ${focusMode ? "text-slate-400" : "text-slate-400"}`}>Progress</span>
                <span className={`text-[11px] font-black ${focusMode ? "text-[#A7C7E7]" : "text-[#6FA8DC]"}`}>{lesson.progress}%</span>
              </div>
              <div className={`h-2 rounded-full overflow-hidden ${focusMode ? "bg-slate-700" : "bg-slate-100"}`}>
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${lesson.gradient}`}
                  style={{ width: `${lesson.progress}%` }}
                />
              </div>
              <p className={`text-[10px] font-semibold mt-1 ${focusMode ? "text-slate-500" : "text-slate-400"}`}>
                {completedCount}/{lesson.chapters.length} chapters done
              </p>
            </div>
          </div>

          {/* Chapters */}
          <div className="flex-1 overflow-y-auto py-3 px-3" style={{ scrollbarWidth: "none" }}>
            <p className={`text-[10px] font-black uppercase tracking-widest px-2 mb-2 ${focusMode ? "text-slate-500" : "text-slate-400"}`}>
              Chapters
            </p>
            {lesson.chapters.map((ch, i) => (
              <button
                key={ch.id}
                onClick={() => setActiveChapter(i)}
                className={`w-full text-left px-3 py-3 rounded-2xl mb-1.5 transition-all group ${
                  activeChapter === i
                    ? focusMode
                      ? "bg-sky-500/20 border border-sky-500/30 text-sky-300"
                      : `bg-gradient-to-r ${lesson.cardGradient} border ${lesson.accentBorder} ${lesson.accentText}`
                    : focusMode
                    ? "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                    : "text-slate-600 hover:bg-slate-50 hover:text-sky-700"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 shrink-0">
                    {ch.completed ? (
                      <CheckCircle2 size={16} className={activeChapter === i ? "" : "text-teal-400"} strokeWidth={2.5} />
                    ) : (
                      <Circle size={16} className="opacity-50" strokeWidth={2} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-black leading-snug">{ch.title}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <Clock size={10} strokeWidth={2.5} className="opacity-60" />
                      <span className="text-[10px] font-semibold opacity-60">{ch.duration} min</span>
                    </div>
                  </div>
                  {activeChapter === i && <ChevronRight size={14} strokeWidth={2.5} className="shrink-0 mt-0.5 opacity-70" />}
                </div>
              </button>
            ))}
          </div>

          {/* Key terms quick ref */}
          <div className={`p-4 border-t ${focusMode ? "border-slate-700/60" : "border-[#D6EAF8]/40"}`}>
            <p className={`text-[10px] font-black uppercase tracking-widest mb-3 ${focusMode ? "text-slate-500" : "text-slate-400"}`}>
              Key Terms
            </p>
            <div className="space-y-2">
              {lesson.keyTerms.slice(0, 3).map((kt) => (
                <div key={kt.term} className={`text-[11px] px-3 py-2 rounded-xl font-bold ${focusMode ? "bg-slate-800 text-slate-300" : `${lesson.accentBg} ${lesson.accentText}`}`}>
                  {kt.term}
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* CENTER: Content */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Top Toolbar */}
          <header className={`shrink-0 px-6 py-4 border-b flex items-center justify-between gap-4 ${
            focusMode
              ? "bg-slate-900/95 border-slate-700 backdrop-blur-xl"
              : "bg-white/70 backdrop-blur-xl border-[#D6EAF8]/60"
          }`}>
            {/* Left: chapter title + info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5 lg:hidden">
                <button onClick={onBack} className={`flex items-center gap-1 text-xs font-bold ${focusMode ? "text-slate-400" : "text-slate-500"}`}>
                  <ArrowLeft size={13} /> Back
                </button>
              </div>
              <h4 className={`font-black truncate ${focusMode ? "text-white" : "text-slate-800"}`}>{chapter.title}</h4>
              <div className="flex items-center gap-3 mt-0.5">
                <span className={`text-[11px] font-bold flex items-center gap-1 ${focusMode ? "text-slate-400" : "text-slate-400"}`}>
                  <Clock size={10} strokeWidth={2.5} /> {chapter.duration} min
                </span>
                <span className={`text-[11px] font-bold flex items-center gap-1 ${focusMode ? "text-slate-400" : "text-slate-400"}`}>
                  <FileText size={10} strokeWidth={2.5} /> Chapter {activeChapter + 1}/{lesson.chapters.length}
                </span>
                {readTime > 0 && (
                  <span className={`text-[11px] font-bold flex items-center gap-1 ${focusMode ? "text-sky-400" : "text-[#6FA8DC]"}`}>
                    <Zap size={10} strokeWidth={2.5} /> {formatReadTime(readTime)} reading
                  </span>
                )}
              </div>
            </div>

            {/* Right: controls */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Ambient sound */}
              <motion.button
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => setAmbientSound(!ambientSound)}
                title="Ambient sound"
                className={`p-2.5 rounded-xl transition-all border ${
                  ambientSound
                    ? "bg-teal-500 text-white border-teal-500 shadow-md shadow-teal-400/30"
                    : focusMode
                    ? "bg-slate-800 text-slate-400 border-slate-700 hover:text-white"
                    : "bg-white text-slate-500 border-[#D6EAF8] hover:text-[#6FA8DC] hover:bg-[#EAF4FB]"
                }`}
              >
                {ambientSound ? <Volume2 size={16} strokeWidth={2.5} /> : <VolumeX size={16} strokeWidth={2.5} />}
              </motion.button>

              {/* Attention tracker toggle */}
              <motion.button
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => { setShowAttentionSetup(true); setShowCameraPrompt(false); }}
                title="Smart Attention"
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all border text-sm font-black ${
                  attentionActive
                    ? "bg-[#6FA8DC] text-white border-[#6FA8DC] shadow-md shadow-[#6FA8DC]/30"
                    : focusMode
                    ? "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-slate-200"
                    : "bg-[#EAF4FB] text-[#4A8CC0] border-[#D6EAF8] hover:bg-[#D6EAF8]"
                }`}
              >
                <Brain size={16} strokeWidth={2.5} />
                <span className="hidden sm:inline">Attention</span>
              </motion.button>

              {/* Focus mode toggle */}
              <motion.button
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => setFocusMode(!focusMode)}
                title="Focus Mode"
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all border text-sm font-black ${
                  focusMode
                    ? "bg-amber-400 text-white border-amber-400 shadow-md shadow-amber-400/30"
                    : "bg-[#EAF4FB] text-[#4A8CC0] border-[#D6EAF8] hover:bg-[#D6EAF8]"
                }`}
              >
                {focusMode ? <Minimize2 size={16} strokeWidth={2.5} /> : <Maximize2 size={16} strokeWidth={2.5} />}
                <span className="hidden sm:inline">{focusMode ? "Exit Focus" : "Focus Mode"}</span>
              </motion.button>
            </div>
          </header>

          {/* Focus Mode Banner */}
          <AnimatePresence>
            {focusMode && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-gradient-to-r from-amber-500/20 to-orange-500/20 border-b border-amber-500/30 px-6 py-2 flex items-center gap-2"
              >
                <motion.div
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-2 h-2 rounded-full bg-amber-400"
                />
                <span className="text-[12px] font-black text-amber-300">Focus Mode Active</span>
                <span className="text-[11px] text-amber-400/70 font-semibold">· Distractions are blocked · Stay in the zone</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Scrollable content */}
          <div
            ref={contentRef}
            className={`flex-1 overflow-y-auto ${
              focusMode ? "bg-slate-900/80" : "bg-transparent"
            }`}
          >
            <div className="max-w-2xl mx-auto px-6 py-8">
              {/* Chapter header */}
              <div className={`mb-8 pb-6 border-b ${focusMode ? "border-slate-700/60" : "border-slate-100"}`}>
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-3 rounded-2xl bg-gradient-to-br ${lesson.gradient} shadow-lg`}>
                    <span className="text-2xl">{lesson.emoji}</span>
                  </div>
                  <div>
                    <div className={`text-[10px] font-black uppercase tracking-widest mb-0.5 ${focusMode ? "text-slate-500" : "text-slate-400"}`}>
                      {lesson.subject} · Chapter {activeChapter + 1}
                    </div>
                    <h1 className={`text-2xl font-black ${focusMode ? "text-white" : "text-slate-900"}`}>
                      {chapter.title}
                    </h1>
                  </div>
                </div>
                <div className={`flex flex-wrap items-center gap-3`}>
                  <span className={`flex items-center gap-1.5 text-[12px] font-bold px-3 py-1.5 rounded-full border ${difficultyColors[lesson.difficulty]}`}>
                    <Star size={11} strokeWidth={2.5} /> {lesson.difficulty}
                  </span>
                  <span className={`flex items-center gap-1.5 text-[12px] font-bold px-3 py-1.5 rounded-full border ${focusMode ? "bg-slate-800 border-slate-600 text-slate-300" : "bg-slate-50 border-slate-200 text-slate-600"}`}>
                    <Clock size={11} strokeWidth={2.5} /> {chapter.duration} min
                  </span>
                  <span className={`flex items-center gap-1.5 text-[12px] font-bold px-3 py-1.5 rounded-full border ${focusMode ? "bg-teal-900/40 border-teal-700 text-teal-400" : "bg-teal-50 border-teal-200 text-teal-700"}`}>
                    <Zap size={11} strokeWidth={2.5} /> +{lesson.xp} XP
                  </span>
                </div>
              </div>

              {/* Lesson blocks */}
              <div className={focusMode ? "text-slate-300" : ""}>
                {chapter.content.map((block, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <BlockRenderer block={block} />
                  </motion.div>
                ))}
              </div>

              {/* Bottom nav */}
              <div className={`mt-12 pt-6 border-t flex items-center justify-between ${focusMode ? "border-slate-700/60" : "border-slate-100"}`}>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setActiveChapter(Math.max(0, activeChapter - 1))}
                  disabled={activeChapter === 0}
                  className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-black text-sm transition-all disabled:opacity-30 ${
                    focusMode
                      ? "bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 shadow-sm"
                  }`}
                >
                  <ArrowLeft size={16} strokeWidth={2.5} /> Previous
                </motion.button>

                {activeChapter < lesson.chapters.length - 1 ? (
                  <motion.button
                    whileHover={{ scale: 1.04, y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setActiveChapter(activeChapter + 1)}
                    className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-sm bg-gradient-to-r ${lesson.gradient} text-white shadow-lg transition-all`}
                  >
                    Next Chapter <ChevronRight size={16} strokeWidth={2.5} />
                  </motion.button>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.04, y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-sm bg-gradient-to-r from-teal-400 to-green-500 text-white shadow-lg"
                  >
                    <CheckCircle2 size={16} strokeWidth={2.5} />
                    Complete Lesson!
                  </motion.button>
                )}
              </div>
            </div>
          </div>
        </main>

        {/* RIGHT: Tools Panel */}
        <aside className={`hidden xl:flex flex-col w-64 shrink-0 border-l p-4 gap-4 ${
          focusMode
            ? "bg-slate-900/95 border-slate-700 backdrop-blur-xl"
            : "bg-white/50 backdrop-blur-xl border-[#D6EAF8]/40"
        }`}>
          {/* Quick stats */}
          <div className={`rounded-2xl p-4 border ${focusMode ? "bg-slate-800/80 border-slate-700" : "border-[#D6EAF8]"}`}
            style={!focusMode ? { background: "linear-gradient(135deg, #EAF4FB, #F7FBFF)" } : undefined}
          >
            <p className={`text-[10px] font-black uppercase tracking-widest mb-3 ${focusMode ? "text-slate-500" : "text-slate-400"}`}>
              Session
            </p>
            <div className="space-y-3">
              {[
                { label: "Reading time", value: formatReadTime(readTime), icon: "⏱️" },
                { label: "Chapters done", value: `${completedCount}/${lesson.chapters.length}`, icon: "📖" },
                { label: "XP earned", value: `+${lesson.xp}`, icon: "⚡" },
                { label: "Rating", value: `${lesson.rating}★`, icon: "⭐" },
              ].map((s) => (
                <div key={s.label} className={`flex items-center justify-between text-[12px] ${focusMode ? "text-slate-300" : "text-slate-600"}`}>
                  <span className="font-semibold flex items-center gap-1.5">
                    <span>{s.icon}</span>{s.label}
                  </span>
                  <span className="font-black">{s.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Key points */}
          <div className={`rounded-2xl p-4 border flex-1 ${focusMode ? "bg-slate-800/80 border-slate-700" : "border-[#D6EAF8]"}`}
            style={!focusMode ? { background: "linear-gradient(135deg, #F7FBFF, #EAF4FB)" } : undefined}
          >
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={14} style={{ color: focusMode ? "#38bdf8" : "#6FA8DC" }} strokeWidth={2.5} />
              <p className={`text-[10px] font-black uppercase tracking-widest ${focusMode ? "text-slate-400" : "text-slate-400"}`}>Key Points</p>
            </div>
            <div className="space-y-2">
              {lesson.keyPoints.map((pt, i) => (
                <div
                  key={i}
                  className={`text-[11px] font-semibold p-2.5 rounded-xl border flex items-start gap-2 leading-snug ${
                    focusMode
                      ? "bg-slate-700/60 border-slate-600 text-slate-300"
                      : `${lesson.accentBg} ${lesson.accentBorder} ${lesson.accentText}`
                  }`}
                >
                  <span className="shrink-0 mt-0.5 text-[9px] font-black opacity-60">0{i + 1}</span>
                  {pt}
                </div>
              ))}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col gap-2">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setFocusMode(!focusMode)}
              className={`w-full py-3 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all ${
                focusMode
                  ? "bg-amber-400 text-white shadow-lg shadow-amber-400/30 hover:bg-amber-500"
                  : "bg-[#EAF4FB] text-[#4A8CC0] border-[#D6EAF8] hover:bg-[#D6EAF8]"
              }`}
            >
              {focusMode ? <Minimize2 size={15} strokeWidth={2.5} /> : <Maximize2 size={15} strokeWidth={2.5} />}
              {focusMode ? "Exit Focus" : "Focus Mode"}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => { setShowAttentionSetup(true); setShowCameraPrompt(false); }}
              className={`w-full py-3 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all ${
                focusMode
                  ? "bg-[#6FA8DC]/20 border border-[#8FB8E0]/30 text-[#A7C7E7]"
                  : "bg-violet-50 text-violet-700 border border-violet-200 hover:bg-violet-100"
              }`}
            >
              <Brain size={15} strokeWidth={2.5} />
              Smart Attention
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className={`w-full py-3 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all ${
                focusMode
                  ? "bg-sky-500/20 text-sky-400 border border-sky-700 hover:bg-sky-500/30"
                  : `bg-gradient-to-r ${lesson.gradient} text-white shadow-md`
              }`}
            >
              <Play size={15} strokeWidth={2.5} fill="currentColor" />
              Continue
            </motion.button>
          </div>
        </aside>
      </div>
    </div>
  );
}