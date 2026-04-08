import { Map, Compass, ArrowRight, Sparkles } from "lucide-react";

const recommendations = [
  {
    title: "Continue where you left off",
    description: "You were reading about the French Revolution. Only 2 pages left — you've got this!",
    icon: Map,
    tag: "In Progress",
    tagBg: "#EAF4FB",
    tagColor: "#6FA8DC",
    tagBorder: "#D6EAF8",
    iconBg: "#EAF4FB",
    iconColor: "#6FA8DC",
    btnGradient: "linear-gradient(135deg, #A7C7E7, #6FA8DC)",
  },
  {
    title: "Suggested: Fractions & Decimals",
    description: "Based on your recent scores, brushing up on this topic will boost your Math grade!",
    icon: Compass,
    tag: "Recommended ✨",
    tagBg: "#EAF4FB",
    tagColor: "#8FB8E0",
    tagBorder: "#C2DFF5",
    iconBg: "#EAF4FB",
    iconColor: "#8FB8E0",
    btnGradient: "linear-gradient(135deg, #C2DFF5, #8FB8E0)",
  },
];

export function LearningPath() {
  return (
    <section
      className="rounded-xl p-5"
      style={{ background: "#ffffff", border: "1px solid #D6EAF8" }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg" style={{ background: "#EAF4FB" }}>
            <Sparkles size={14} style={{ color: "#6FA8DC" }} strokeWidth={2} />
          </div>
          <p className="text-sm font-semibold" style={{ color: "#2F3A4A" }}>Recommended</p>
        </div>
        <div
          className="hidden sm:flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full border"
          style={{ color: "#6FA8DC", background: "#EAF4FB", borderColor: "#D6EAF8" }}
        >
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#8FB8E0" }} />
          AI-powered
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {recommendations.map((rec, i) => (
          <div
            key={i}
            className="flex flex-col gap-2.5 p-3.5 rounded-xl border transition-all hover:shadow-sm"
            style={{ background: "#F7FBFF", borderColor: "#EAF4FB" }}
          >
            <div className="flex items-start gap-2.5">
              <div className="p-1.5 rounded-lg shrink-0" style={{ background: rec.iconBg }}>
                <rec.icon size={15} style={{ color: rec.iconColor }} strokeWidth={2} />
              </div>
              <div>
                <span
                  className="inline-flex text-[10px] font-medium px-2 py-0.5 rounded-md border mb-1"
                  style={{ background: rec.tagBg, color: rec.tagColor, borderColor: rec.tagBorder }}
                >
                  {rec.tag}
                </span>
                <h3 className="text-xs font-semibold leading-snug" style={{ color: "#2F3A4A" }}>{rec.title}</h3>
              </div>
            </div>
            <p className="text-[11px] leading-relaxed" style={{ color: "#8FB8E0" }}>{rec.description}</p>
            <button
              className="flex items-center justify-center gap-1.5 text-xs font-medium py-2 px-3 rounded-lg transition-opacity hover:opacity-90 text-white"
              style={{ background: rec.btnGradient }}
            >
              Check it out
              <ArrowRight size={12} />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
