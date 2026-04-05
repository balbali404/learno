import { ArrowRight, BookOpen, Clock, Sparkles } from "lucide-react";

const lessons = [
  {
    title: "Introduction to Photosynthesis",
    subject: "Biology",
    emoji: "🌿",
    preview: "Learn how plants convert sunlight into chemical energy using chlorophyll.",
    progress: 75,
    timeLeft: "~10 min left",
    accentColor: "bg-teal-500",
    tagBg: "bg-teal-50 text-teal-700",
  },
  {
    title: "Algebraic Expressions",
    subject: "Mathematics",
    emoji: "🔢",
    preview: "Understanding variables, constants, and basic algebraic operations.",
    progress: 30,
    timeLeft: "~22 min left",
    accentColor: "bg-blue-500",
    tagBg: "bg-blue-50 text-blue-700",
  },
  {
    title: "The Industrial Revolution",
    subject: "History",
    emoji: "📜",
    preview: "Explore the transition to new manufacturing processes in the 18th century.",
    progress: 0,
    timeLeft: "~35 min",
    accentColor: "bg-amber-500",
    tagBg: "bg-amber-50 text-amber-700",
  },
];

export function LessonSummaries() {
  return (
    <section className="bg-white border border-gray-200 rounded-xl p-5 md:p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-blue-50 rounded-lg">
            <BookOpen size={15} className="text-blue-500" strokeWidth={2} />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800">Continue Reading</p>
            <p className="text-xs text-gray-400 mt-0.5">Jump right back into your current summaries.</p>
          </div>
        </div>
        <button className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors border border-blue-100">
          View all
          <ArrowRight size={13} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {lessons.map((lesson, i) => (
          <div
            key={i}
            className="group flex flex-col bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-gray-300 hover:shadow-sm transition-all"
          >
            {/* Colored top bar */}
            <div className={`h-0.5 w-full ${lesson.accentColor}`} />

            <div className="p-4 flex flex-col flex-1">
              {/* Subject + time */}
              <div className="flex items-center justify-between mb-3">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium ${lesson.tagBg}`}>
                  {lesson.emoji} {lesson.subject}
                </span>
                <span className="flex items-center gap-1 text-[11px] text-gray-400">
                  <Clock size={10} strokeWidth={2} />
                  {lesson.timeLeft}
                </span>
              </div>

              <h3 className="text-sm font-semibold text-gray-800 leading-snug mb-1.5 line-clamp-2">
                {lesson.title}
              </h3>

              <p className="text-xs text-gray-500 mb-4 line-clamp-2 leading-relaxed flex-grow">
                {lesson.preview}
              </p>

              <div className="mt-auto">
                <div className="flex justify-between items-center text-[11px] text-gray-500 mb-1.5">
                  <span>Progress</span>
                  <span className="font-medium text-gray-700">
                    {lesson.progress > 0 ? `${lesson.progress}%` : "New"}
                  </span>
                </div>
                <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden mb-3">
                  <div
                    className={`h-full rounded-full ${lesson.accentColor} transition-all`}
                    style={{ width: `${lesson.progress || 0}%` }}
                  />
                </div>

                <button className="w-full text-xs font-medium py-2 rounded-lg border border-gray-200 text-gray-600 bg-gray-50 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 flex items-center justify-center gap-1.5 transition-all">
                  {lesson.progress === 0 ? "Start Lesson" : "Continue Reading"}
                  <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* AI hint */}
      <div className="mt-4 flex items-center gap-2 text-xs font-medium text-blue-600 bg-blue-50 rounded-lg px-3 py-2.5 border border-blue-100">
        <Sparkles size={13} />
        AI is generating your next summary based on your progress...
      </div>
    </section>
  );
}
