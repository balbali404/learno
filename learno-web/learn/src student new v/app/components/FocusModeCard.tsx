import { Target, ArrowRight, Headphones, Timer } from "lucide-react";

export function FocusModeCard() {
  return (
    <section
      className="rounded-xl p-5 cursor-pointer group transition-opacity hover:opacity-95"
      style={{ background: "linear-gradient(135deg, #A7C7E7 0%, #6FA8DC 100%)" }}
    >
      <div className="flex flex-col gap-4">
        {/* Icon + badge */}
        <div className="flex items-center justify-between">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(255,255,255,0.25)" }}>
            <Target size={20} strokeWidth={2} className="text-white" />
          </div>
          <span
            className="text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wide"
            style={{ background: "rgba(255,255,255,0.3)", color: "#2F3A4A" }}
          >
            NEW
          </span>
        </div>

        {/* Title */}
        <div>
          <h2 className="text-base font-semibold mb-1 text-white">Focus Mode</h2>
          <p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.85)" }}>
            A distraction-free reading experience. Hide the noise, find your flow. 🧘
          </p>
        </div>

        {/* Features */}
        <div className="space-y-2">
          {[
            { icon: Timer,      label: "Pomodoro Timer included" },
            { icon: Headphones, label: "Focus music & sounds"    },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2 rounded-lg px-3 py-2" style={{ background: "rgba(255,255,255,0.2)" }}>
              <Icon size={13} strokeWidth={2} style={{ color: "rgba(255,255,255,0.8)" }} className="shrink-0" />
              <span className="text-xs" style={{ color: "rgba(255,255,255,0.9)" }}>{label}</span>
            </div>
          ))}
        </div>

        {/* CTA */}
        <button
          className="flex items-center justify-between font-medium py-2.5 px-4 rounded-lg text-xs group/btn"
          style={{ background: "#ffffff", color: "#6FA8DC" }}
        >
          Enter Focus Mode
          <ArrowRight size={14} className="group-hover/btn:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </section>
  );
}
