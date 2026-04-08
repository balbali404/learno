import { ArrowRight, BookOpen, Clock, Sparkles } from "lucide-react";

const lessons = [
  {
    title: "Introduction to Photosynthesis",
    subject: "Biology",
    emoji: "🌿",
    preview: "Learn how plants convert sunlight into chemical energy using chlorophyll.",
    progress: 75,
    timeLeft: "~10 min left",
    barColor: "#6FA8DC",
  },
  {
    title: "Algebraic Expressions",
    subject: "Mathematics",
    emoji: "🔢",
    preview: "Understanding variables, constants, and basic algebraic operations.",
    progress: 30,
    timeLeft: "~22 min left",
    barColor: "#8FB8E0",
  },
  {
    title: "The Industrial Revolution",
    subject: "History",
    emoji: "📜",
    preview: "Explore the transition to new manufacturing processes in the 18th century.",
    progress: 0,
    timeLeft: "~35 min",
    barColor: "#A7C7E7",
  },
];

export function LessonSummaries() {
  return (
    <section
      className="rounded-xl p-5 md:p-6"
      style={{ background: "#ffffff", border: "1px solid #D6EAF8" }}
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg" style={{ background: "#EAF4FB" }}>
            <BookOpen size={15} style={{ color: "#6FA8DC" }} strokeWidth={2} />
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: "#2F3A4A" }}>Continue Reading</p>
            <p className="text-xs mt-0.5" style={{ color: "#A7C7E7" }}>Jump right back into your current summaries.</p>
          </div>
        </div>
        <button
          className="hidden sm:flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors border"
          style={{ background: "#EAF4FB", color: "#6FA8DC", borderColor: "#D6EAF8" }}
        >
          View all
          <ArrowRight size={13} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {lessons.map((lesson, i) => (
          <div
            key={i}
            className="group flex flex-col rounded-xl overflow-hidden transition-all hover:shadow-sm"
            style={{ background: "#ffffff", border: "1px solid #D6EAF8" }}
          >
            {/* Colored top bar */}
            <div className="h-0.5 w-full" style={{ background: lesson.barColor }} />

            <div className="p-4 flex flex-col flex-1">
              {/* Subject + time */}
              <div className="flex items-center justify-between mb-3">
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium"
                  style={{ background: "#EAF4FB", color: "#6FA8DC" }}
                >
                  {lesson.emoji} {lesson.subject}
                </span>
                <span className="flex items-center gap-1 text-[11px]" style={{ color: "#A7C7E7" }}>
                  <Clock size={10} strokeWidth={2} />
                  {lesson.timeLeft}
                </span>
              </div>

              <h3 className="text-sm font-semibold leading-snug mb-1.5 line-clamp-2" style={{ color: "#2F3A4A" }}>
                {lesson.title}
              </h3>

              <p className="text-xs mb-4 line-clamp-2 leading-relaxed flex-grow" style={{ color: "#8FB8E0" }}>
                {lesson.preview}
              </p>

              <div className="mt-auto">
                <div className="flex justify-between items-center text-[11px] mb-1.5" style={{ color: "#A7C7E7" }}>
                  <span>Progress</span>
                  <span className="font-medium" style={{ color: "#2F3A4A" }}>
                    {lesson.progress > 0 ? `${lesson.progress}%` : "New"}
                  </span>
                </div>
                <div className="w-full h-1 rounded-full overflow-hidden mb-3" style={{ background: "#EAF4FB" }}>
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${lesson.progress || 0}%`, background: lesson.barColor }}
                  />
                </div>

                <button
                  className="w-full text-xs font-medium py-2 rounded-lg border flex items-center justify-center gap-1.5 transition-all hover:opacity-80"
                  style={{ background: "#EAF4FB", borderColor: "#D6EAF8", color: "#6FA8DC" }}
                >
                  {lesson.progress === 0 ? "Start Lesson" : "Continue Reading"}
                  <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* AI hint */}
      <div
        className="mt-4 flex items-center gap-2 text-xs font-medium rounded-lg px-3 py-2.5 border"
        style={{ background: "#EAF4FB", borderColor: "#D6EAF8", color: "#6FA8DC" }}
      >
        <Sparkles size={13} />
        AI is generating your next summary based on your progress...
      </div>
    </section>
  );
}
