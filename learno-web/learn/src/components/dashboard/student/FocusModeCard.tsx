import { Target, ArrowRight, Headphones, Timer } from "lucide-react";
import Link from "next/link";

export function FocusModeCard() {
  return (
    <section className="bg-blue-500 rounded-xl p-5 text-white group hover:bg-blue-600 transition-colors">
      <div className="flex flex-col gap-4">
        {/* Icon + badge */}
        <div className="flex items-center justify-between">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <Target size={20} strokeWidth={2} className="text-white" />
          </div>
          <span className="bg-yellow-300 text-yellow-900 text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wide">
            NEW
          </span>
        </div>

        {/* Title */}
        <div>
          <h2 className="text-base font-semibold mb-1">Focus Mode</h2>
          <p className="text-blue-100 text-xs leading-relaxed">
            A distraction-free reading experience. Hide the noise, find your flow. 🧘
          </p>
        </div>

        {/* Features */}
        <div className="space-y-2">
          {[
            { icon: Timer,      label: "Pomodoro Timer included" },
            { icon: Headphones, label: "Focus music & sounds" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2 bg-white/15 rounded-lg px-3 py-2">
              <Icon size={13} strokeWidth={2} className="text-blue-100 shrink-0" />
              <span className="text-xs text-white/90">{label}</span>
            </div>
          ))}
        </div>

        {/* CTA */}
        <Link
          href="/student/focus"
          className="flex items-center justify-between bg-white text-blue-600 font-medium py-2.5 px-4 rounded-lg text-xs hover:bg-blue-50 transition-colors group/btn"
        >
          Enter Focus Mode
          <ArrowRight size={14} className="group-hover/btn:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </section>
  );
}
