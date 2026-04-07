import { motion } from 'motion/react';
import { Trophy, Zap, CheckCircle2, Circle } from 'lucide-react';
import { formatNumber } from './ui/utils';
import { useStudentDashboardContext } from './StudentContext';

export function XPLevelCard() {
  const { xp, allProgress, quizzesSummary } = useStudentDashboardContext();

  const level = xp.currentLevel ?? 1;
  const currentXP = xp.totalXP ?? 0;
  const xpToNextLevel = xp.xpToNextLevel ?? 120;
  const nextLevelTotal = currentXP + xpToNextLevel;
  const pctToNext =
    nextLevelTotal > 0
      ? Math.round((currentXP / nextLevelTotal) * 100)
      : 0;

  const completedToday = xp.dailyLessonsDone ?? 0;
  const missions = [
    {
      label: 'Complete 1 lesson summary',
      xp: 50,
      done: completedToday >= 1,
    },
    {
      label: 'Study for 30 minutes',
      xp: 30,
      done:
        allProgress.reduce((sum, progress) => sum + (progress.timeSpentMin ?? 0), 0) >= 30,
    },
    {
      label: 'Answer 5 quiz questions',
      xp: 40,
      done: quizzesSummary.attempts >= 1,
    },
    {
      label: "Review yesterday's notes",
      xp: 20,
      done: allProgress.length >= 2,
    },
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-4 h-full">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 bg-amber-50 rounded-lg">
              <Trophy size={15} className="text-amber-500" strokeWidth={2} />
            </div>
            <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
              Scholar Rank
            </span>
          </div>
          <p className="text-gray-900 mb-0.5" style={{ fontWeight: 700, fontSize: '1.25rem' }}>
            Level {level}
          </p>
          <p className="text-xs text-gray-500">Keep studying to reach Level {level + 1}</p>
        </div>

        <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center">
          <span className="text-amber-600 font-bold" style={{ fontSize: '1.1rem' }}>
            {level}
          </span>
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Zap size={11} className="text-amber-400" strokeWidth={2.5} />
            <span className="font-medium text-gray-700">{formatNumber(currentXP)}</span>
            <span className="text-gray-400">/ {formatNumber(nextLevelTotal)} XP</span>
          </div>
          <span className="text-[11px] font-medium text-blue-600">{pctToNext}% to Lv.{level + 1}</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.max(0, Math.min(100, pctToNext))}%` }}
            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
            className="h-full bg-blue-500 rounded-full"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
            Daily Missions
          </span>
          <span className="text-[11px] font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
            {missions.filter((mission) => mission.done).length}/{missions.length}
          </span>
        </div>
        <div className="space-y-2">
          {missions.map((mission) => (
            <div
              key={mission.label}
              className={`flex items-center gap-2.5 p-2.5 rounded-lg border transition-colors ${
                mission.done
                  ? 'bg-green-50 border-green-100'
                  : 'bg-gray-50 border-gray-100'
              }`}
            >
              {mission.done ? (
                <CheckCircle2 size={15} className="text-green-500 shrink-0" strokeWidth={2} />
              ) : (
                <Circle size={15} className="text-gray-300 shrink-0" strokeWidth={2} />
              )}
              <span
                className={`text-xs flex-1 ${
                  mission.done ? 'text-gray-400 line-through' : 'text-gray-700'
                }`}
              >
                {mission.label}
              </span>
              <span
                className={`text-[10px] font-medium px-1.5 py-0.5 rounded-md ${
                  mission.done
                    ? 'bg-green-100 text-green-600'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                +{mission.xp} XP
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
