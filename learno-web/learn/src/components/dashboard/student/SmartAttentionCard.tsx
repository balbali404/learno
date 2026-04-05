import { Eye, MousePointerClick, AlertCircle, Brain } from "lucide-react";

interface RingProps {
  percent: number;
  color: string;
  size: number;
  strokeWidth: number;
}

function CircleRing({ percent, color, size, strokeWidth }: RingProps) {
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (percent / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f3f4f6" strokeWidth={strokeWidth} />
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" stroke={color} strokeWidth={strokeWidth}
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
      />
    </svg>
  );
}

export function SmartAttentionCard() {
  return (
    <section className="bg-white border border-gray-200 rounded-xl p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-50 rounded-lg">
            <Eye size={14} className="text-blue-500" strokeWidth={2} />
          </div>
          <p className="text-sm font-semibold text-gray-800">Stay on Track 👀</p>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-100">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          Live
        </div>
      </div>

      <p className="text-xs text-gray-500 leading-relaxed mb-4">
        We subtly monitor your learning pace to help you stay focused. No stress — just your friendly study buddy! 🤗
      </p>

      {/* Ring indicators */}
      <div className="flex items-center justify-around mb-4">
        {[
          { percent: 85, color: "#06b6d4", label: "Focus\nScore",    text: "85%", textColor: "text-cyan-600"  },
          { percent: 68, color: "#3b82f6", label: "Reading\nSpeed",  text: "68%", textColor: "text-blue-600"  },
          { percent: 92, color: "#f97316", label: "Retention\nRate", text: "92%", textColor: "text-orange-500" },
        ].map((item, i) => (
          <div key={i} className="flex flex-col items-center gap-1.5">
            <div className="relative">
              <CircleRing percent={item.percent} color={item.color} size={64} strokeWidth={6} />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className={`text-xs font-semibold ${item.textColor}`}>{item.text}</span>
              </div>
            </div>
            <span className="text-[10px] text-gray-500 text-center leading-tight whitespace-pre-line">
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* Status rows */}
      <div className="space-y-2 mb-3">
        <div className="flex items-center justify-between p-2.5 bg-green-50 border border-green-100 rounded-lg">
          <div className="flex items-center gap-2">
            <MousePointerClick size={13} className="text-green-500" strokeWidth={2} />
            <span className="text-xs font-medium text-gray-700">Scrolling steady</span>
          </div>
          <span className="text-[11px] font-medium text-green-700 bg-green-100 px-2 py-0.5 rounded-md">
            Great ✓
          </span>
        </div>
        <div className="flex items-center justify-between p-2.5 bg-amber-50 border border-amber-100 rounded-lg">
          <div className="flex items-center gap-2">
            <AlertCircle size={13} className="text-amber-500" strokeWidth={2} />
            <span className="text-xs font-medium text-gray-700">Paused too long</span>
          </div>
          <span className="text-[11px] font-medium text-amber-700 bg-amber-100 px-2 py-0.5 rounded-md">
            Check-in?
          </span>
        </div>
      </div>

      {/* Tip */}
      <div className="flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-lg p-3">
        <Brain size={13} className="text-blue-500 mt-0.5 shrink-0" strokeWidth={2} />
        <p className="text-[11px] text-blue-700 leading-snug">
          Tip: Try the Pomodoro method — 25 min study, 5 min break. Your brain will thank you! 🧠
        </p>
      </div>
    </section>
  );
}
