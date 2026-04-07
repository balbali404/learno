import { CheckCircle2, Clock, Flame, Award } from 'lucide-react';
import { useStudentDashboardContext } from './StudentContext';

export function StatsSection() {
  const {
    completedLessons,
    allProgress,
    xp,
    quizzesSummary,
    averageProgress,
    engagementOverview,
  } = useStudentDashboardContext();

  const totalMinutes = allProgress.reduce(
    (sum, lesson) => sum + (lesson.timeSpentMin ?? 0),
    0,
  );
  const focusHours = Math.floor(totalMinutes / 60);
  const focusMins = totalMinutes % 60;
  const streak = xp.currentStreak ?? 0;

  const stats = [
    {
      title: 'Lessons Completed',
      value: `${completedLessons}`,
      change: `${averageProgress}% average progress`,
      icon: CheckCircle2,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-500',
      changeBg: 'bg-green-50 text-green-700 border border-green-100',
      bar: Math.min(100, averageProgress),
      barColor: 'bg-blue-500',
    },
    {
      title: 'Focus Time',
      value: `${focusHours}h ${focusMins}m`,
      change: `${allProgress.length} lessons tracked`,
      icon: Clock,
      iconBg: 'bg-cyan-50',
      iconColor: 'text-cyan-600',
      changeBg: 'bg-cyan-50 text-cyan-700 border border-cyan-100',
      bar: Math.min(100, Math.round(totalMinutes / 5)),
      barColor: 'bg-cyan-500',
    },
    {
      title: 'Current Streak',
      value: `${streak} Days`,
      change: `Focus ${engagementOverview.averageConcentration}%`,
      icon: Flame,
      iconBg: 'bg-orange-50',
      iconColor: 'text-orange-500',
      changeBg: 'bg-orange-50 text-orange-700 border border-orange-100',
      bar: Math.min(100, streak * 10),
      barColor: 'bg-orange-400',
    },
    {
      title: 'Average Quiz Score',
      value: `${quizzesSummary.avgScore}%`,
      change: `${quizzesSummary.passRate}% pass · ${quizzesSummary.concentration}% concentration`,
      icon: Award,
      iconBg: 'bg-indigo-50',
      iconColor: 'text-indigo-500',
      changeBg: 'bg-indigo-50 text-indigo-700 border border-indigo-100',
      bar: Math.min(100, quizzesSummary.avgScore),
      barColor: 'bg-indigo-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div
          key={stat.title}
          className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-3 hover:border-gray-300 transition-colors"
        >
          <div className="flex items-center justify-between">
            <div className={`p-2 rounded-lg ${stat.iconBg}`}>
              <stat.icon size={18} className={stat.iconColor} strokeWidth={2} />
            </div>
            <span className={`text-[11px] font-medium px-2 py-0.5 rounded-md ${stat.changeBg}`}>
              {stat.change}
            </span>
          </div>

          <div>
            <p className="text-gray-900 mb-0.5" style={{ fontSize: '1.5rem', fontWeight: 700 }}>
              {stat.value}
            </p>
            <p className="text-xs text-gray-500">{stat.title}</p>
          </div>

          <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden mt-auto">
            <div
              className={`h-full rounded-full ${stat.barColor}`}
              style={{ width: `${Math.max(0, Math.min(100, stat.bar))}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
