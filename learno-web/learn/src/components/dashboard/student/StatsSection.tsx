import { CheckCircle2, Clock, Flame, Award } from "lucide-react";

const stats = [
  {
    title: "Lessons Completed",
    value: "24",
    change: "+3 this week",
    icon: CheckCircle2,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-500",
    changeBg: "bg-green-50 text-green-700 border border-green-100",
    bar: 60,
    barColor: "bg-blue-500",
  },
  {
    title: "Focus Time Today",
    value: "2h 15m",
    change: "+30min vs yesterday",
    icon: Clock,
    iconBg: "bg-cyan-50",
    iconColor: "text-cyan-600",
    changeBg: "bg-green-50 text-green-700 border border-green-100",
    bar: 75,
    barColor: "bg-cyan-500",
  },
  {
    title: "Current Streak",
    value: "5 Days",
    change: "🔥 Personal best!",
    icon: Flame,
    iconBg: "bg-orange-50",
    iconColor: "text-orange-500",
    changeBg: "bg-orange-50 text-orange-700 border border-orange-100",
    bar: 45,
    barColor: "bg-orange-400",
  },
  {
    title: "Average Score",
    value: "92%",
    change: "↑ up from 87%",
    icon: Award,
    iconBg: "bg-indigo-50",
    iconColor: "text-indigo-500",
    changeBg: "bg-green-50 text-green-700 border border-green-100",
    bar: 92,
    barColor: "bg-indigo-500",
  },
];

export function StatsSection() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => (
        <div
          key={i}
          className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-3 hover:border-gray-300 transition-colors cursor-pointer"
        >
          {/* Top row */}
          <div className="flex items-center justify-between">
            <div className={`p-2 rounded-lg ${stat.iconBg}`}>
              <stat.icon size={18} className={stat.iconColor} strokeWidth={2} />
            </div>
            <span className={`text-[11px] font-medium px-2 py-0.5 rounded-md ${stat.changeBg}`}>
              {stat.change}
            </span>
          </div>

          {/* Value */}
          <div>
            <p className="text-gray-900 mb-0.5" style={{ fontSize: "1.5rem", fontWeight: 700 }}>
              {stat.value}
            </p>
            <p className="text-xs text-gray-500">{stat.title}</p>
          </div>

          {/* Progress bar */}
          <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden mt-auto">
            <div
              className={`h-full rounded-full ${stat.barColor}`}
              style={{ width: `${stat.bar}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
