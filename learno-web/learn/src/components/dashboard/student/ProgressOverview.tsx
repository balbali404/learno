import { TrendingUp, Award, Zap } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip } from 'recharts';
import { useStudentDashboardContext } from './StudentContext';

export function ProgressOverview() {
  const { allProgress, quizzesSummary, completedLessons, averageProgress } =
    useStudentDashboardContext();

  const weeklyData = allProgress
    .slice(0, 7)
    .reverse()
    .map((item, index) => ({
      name: `D${index + 1}`,
      score: item.progressPercent ?? 0,
    }));

  const subjectMap = new Map<string, number[]>();

  allProgress.forEach((item) => {
    const subject = item.lesson?.subject?.name ?? 'General';
    const current = subjectMap.get(subject) ?? [];
    current.push(item.progressPercent ?? 0);
    subjectMap.set(subject, current);
  });

  const subjectRows = Array.from(subjectMap.entries())
    .map(([label, values]) => ({
      label,
      pct: Math.round(values.reduce((sum, value) => sum + value, 0) / values.length),
      color:
        label === 'Biology'
          ? 'bg-teal-500'
          : label === 'Mathematics'
            ? 'bg-blue-500'
            : label === 'History'
              ? 'bg-amber-500'
              : label === 'Physics'
                ? 'bg-violet-500'
                : 'bg-slate-500',
    }))
    .slice(0, 3);

  const trendLabel =
    allProgress.length >= 2
      ? (allProgress[0]?.progressPercent ?? 0) - (allProgress[1]?.progressPercent ?? 0)
      : 0;

  return (
    <section className="bg-white border border-gray-200 rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <TrendingUp size={15} className="text-blue-500" strokeWidth={2} />
          <p className="text-sm font-semibold text-gray-800">Your Progress</p>
        </div>
        <span className="text-[11px] font-medium text-green-700 bg-green-50 border border-green-100 px-2 py-0.5 rounded-md">
          {trendLabel >= 0 ? '+' : ''}{trendLabel}% latest trend
        </span>
      </div>

      <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-xl p-3 mb-4">
        <div className="p-1.5 bg-white border border-gray-200 rounded-lg">
          <Award size={16} className="text-amber-500" strokeWidth={2} />
        </div>
        <div>
          <p className="text-xs font-semibold text-gray-800">You're doing great!</p>
          <p className="text-[11px] text-gray-500 mt-0.5">
            {completedLessons} lessons completed, {quizzesSummary.passRate}% quiz pass rate.
          </p>
        </div>
      </div>

      <div className="space-y-3 mb-4">
        {(subjectRows.length > 0
          ? subjectRows
          : [{ label: 'General', pct: averageProgress, color: 'bg-blue-500' }]
        ).map((subject) => (
          <div key={subject.label}>
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-gray-600">{subject.label}</span>
              <span className="text-[11px] font-medium text-gray-500">{subject.pct}%</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${subject.color} transition-all`}
                style={{ width: `${Math.max(0, Math.min(100, subject.pct))}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div>
        <div className="flex items-center gap-1.5 mb-3">
          <Zap size={13} className="text-amber-400" strokeWidth={2} />
          <p className="text-xs font-medium text-gray-700">Recent Activity</p>
        </div>
        <div className="h-32 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={weeklyData.length > 0 ? weeklyData : [{ name: 'Today', score: averageProgress }]}
              margin={{ top: 4, right: 0, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="studentProgressArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: '#9ca3af', fontWeight: 500 }}
                dy={6}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                  fontSize: '12px',
                  fontWeight: 500,
                }}
                itemStyle={{ color: '#3b82f6' }}
              />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#3b82f6"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#studentProgressArea)"
                dot={{ r: 3, fill: '#3b82f6', strokeWidth: 1.5, stroke: '#fff' }}
                activeDot={{ r: 5, fill: '#2563eb', stroke: '#fff', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
