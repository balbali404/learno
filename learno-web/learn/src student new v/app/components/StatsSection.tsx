import { CheckCircle2, Clock, Flame, Award } from "lucide-react";

const stats = [
  {
    title: "Lessons Completed",
    value: "24",
    change: "+3 this week",
    icon: CheckCircle2,
    bar: 60,
    barColor: "#6FA8DC",
  },
  {
    title: "Focus Time Today",
    value: "2h 15m",
    change: "+30min vs yesterday",
    icon: Clock,
    bar: 75,
    barColor: "#8FB8E0",
  },
  {
    title: "Current Streak",
    value: "5 Days",
    change: "🔥 Personal best!",
    icon: Flame,
    bar: 45,
    barColor: "#A7C7E7",
  },
  {
    title: "Average Score",
    value: "92%",
    change: "↑ up from 87%",
    icon: Award,
    bar: 92,
    barColor: "#6FA8DC",
  },
];

export function StatsSection() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => (
        <div
          key={i}
          className="rounded-xl p-5 flex flex-col gap-3 cursor-pointer transition-all hover:shadow-sm"
          style={{ background: "#ffffff", border: "1px solid #D6EAF8" }}
        >
          {/* Top row */}
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg" style={{ background: "#EAF4FB" }}>
              <stat.icon size={18} strokeWidth={2} style={{ color: "#6FA8DC" }} />
            </div>
            <span
              className="text-[11px] font-medium px-2 py-0.5 rounded-md"
              style={{ background: "#EAF4FB", color: "#6FA8DC", border: "1px solid #D6EAF8" }}
            >
              {stat.change}
            </span>
          </div>

          {/* Value */}
          <div>
            <p className="mb-0.5" style={{ fontSize: "1.5rem", fontWeight: 700, color: "#2F3A4A" }}>
              {stat.value}
            </p>
            <p className="text-xs" style={{ color: "#8FB8E0" }}>{stat.title}</p>
          </div>

          {/* Progress bar */}
          <div className="h-1 w-full rounded-full overflow-hidden mt-auto" style={{ background: "#EAF4FB" }}>
            <div
              className="h-full rounded-full"
              style={{ width: `${stat.bar}%`, background: stat.barColor }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
