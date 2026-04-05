import { Map, Compass, ArrowRight, Sparkles } from "lucide-react";

const recommendations = [
  {
    title: "Continue where you left off",
    description: "You were reading about the French Revolution. Only 2 pages left — you've got this!",
    icon: Map,
    emoji: "🗺️",
    tag: "In Progress",
    tagBg: "bg-blue-50 text-blue-700 border-blue-100",
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
    btnClass: "bg-blue-500 hover:bg-blue-600 text-white",
  },
  {
    title: "Suggested: Fractions & Decimals",
    description: "Based on your recent scores, brushing up on this topic will boost your Math grade!",
    icon: Compass,
    emoji: "🧭",
    tag: "Recommended ✨",
    tagBg: "bg-amber-50 text-amber-700 border-amber-100",
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
    btnClass: "bg-amber-500 hover:bg-amber-600 text-white",
  },
];

export function LearningPath() {
  return (
    <section className="bg-white border border-gray-200 rounded-xl p-5 md:p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-blue-50 rounded-lg">
            <Sparkles size={15} className="text-blue-500" strokeWidth={2} />
          </div>
          <p className="text-sm font-semibold text-gray-800">Recommended for You</p>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-medium text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
          AI-powered
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        {recommendations.map((rec, i) => (
          <div
            key={i}
            className="flex-1 flex flex-col gap-3 p-4 rounded-xl border border-gray-200 bg-gray-50 hover:border-gray-300 hover:bg-white transition-all"
          >
            {/* Header */}
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${rec.iconBg} shrink-0`}>
                <rec.icon size={17} className={rec.iconColor} strokeWidth={2} />
              </div>
              <div>
                <span className={`inline-flex text-[10px] font-medium px-2 py-0.5 rounded-md border mb-1.5 ${rec.tagBg}`}>
                  {rec.tag}
                </span>
                <h3 className="text-sm font-semibold text-gray-800 leading-snug">{rec.title}</h3>
              </div>
            </div>

            <p className="text-xs text-gray-500 leading-relaxed">{rec.description}</p>

            <button
              className={`mt-auto flex items-center justify-center gap-1.5 text-xs font-medium py-2.5 px-4 rounded-lg transition-colors ${rec.btnClass}`}
            >
              Check it out
              <ArrowRight size={13} />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
