import Link from 'next/link';
import { ArrowRight, BookOpen, Clock, Sparkles } from 'lucide-react';
import { useStudentDashboardContext } from './StudentContext';

const subjectAccent: Record<string, { bar: string; tag: string; emoji: string }> = {
  Biology: {
    bar: 'bg-teal-500',
    tag: 'bg-teal-50 text-teal-700',
    emoji: '🌿',
  },
  Mathematics: {
    bar: 'bg-blue-500',
    tag: 'bg-blue-50 text-blue-700',
    emoji: '🔢',
  },
  History: {
    bar: 'bg-amber-500',
    tag: 'bg-amber-50 text-amber-700',
    emoji: '📜',
  },
  Physics: {
    bar: 'bg-violet-500',
    tag: 'bg-violet-50 text-violet-700',
    emoji: '⚡',
  },
  English: {
    bar: 'bg-rose-500',
    tag: 'bg-rose-50 text-rose-700',
    emoji: '📚',
  },
};

const toTimeLabel = (minutes: number) => {
  if (minutes <= 0) {
    return 'Quick review';
  }

  return `~${minutes} min`;
};

export function LessonSummaries() {
  const { recentProgress } = useStudentDashboardContext();

  const lessons = recentProgress.slice(0, 6);

  return (
    <section className="bg-white border border-gray-200 rounded-xl p-5 md:p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-blue-50 rounded-lg">
            <BookOpen size={15} className="text-blue-500" strokeWidth={2} />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800">Continue Reading</p>
            <p className="text-xs text-gray-400 mt-0.5">
              Your latest lessons from real dashboard data.
            </p>
          </div>
        </div>
        <Link
          href="/student/lessons"
          className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors border border-blue-100"
        >
          View all
          <ArrowRight size={13} />
        </Link>
      </div>

      {lessons.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center">
          <p className="text-sm font-medium text-gray-700">No lesson progress yet.</p>
          <p className="mt-1 text-xs text-gray-500">
            Start a lesson to see your summaries here.
          </p>
          <Link
            href="/student/lessons"
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-500 px-3 py-2 text-xs font-medium text-white hover:bg-blue-600"
          >
            Open Lessons
            <ArrowRight size={13} />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {lessons.map((progress) => {
            const lesson = progress.lesson;
            if (!lesson) {
              return null;
            }

            const subject = lesson.subject?.name ?? 'General';
            const accent = subjectAccent[subject] ?? {
              bar: 'bg-blue-500',
              tag: 'bg-gray-50 text-gray-700',
              emoji: '📘',
            };

            const progressPercent = Math.max(0, Math.min(100, progress.progressPercent ?? 0));
            const estimatedDuration = lesson.totalDurationMin ?? 0;
            const spent = progress.timeSpentMin ?? 0;
            const left = Math.max(0, estimatedDuration - spent);

            return (
              <article
                key={progress.id}
                className="group flex flex-col bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-gray-300 hover:shadow-sm transition-all"
              >
                <div className={`h-0.5 w-full ${accent.bar}`} />

                <div className="p-4 flex flex-col flex-1">
                  <div className="flex items-center justify-between mb-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium ${accent.tag}`}>
                      {accent.emoji} {subject}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] text-gray-400">
                      <Clock size={10} strokeWidth={2} />
                      {toTimeLabel(left)} left
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-gray-800 leading-snug mb-1.5 line-clamp-2">
                    {lesson.title}
                  </h3>

                  <p className="text-xs text-gray-500 mb-4 line-clamp-2 leading-relaxed flex-grow">
                    {lesson.description ?? 'Continue this lesson to unlock more progress and XP.'}
                  </p>

                  <div className="mt-auto">
                    <div className="flex justify-between items-center text-[11px] text-gray-500 mb-1.5">
                      <span>Progress</span>
                      <span className="font-medium text-gray-700">{progressPercent}%</span>
                    </div>
                    <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden mb-3">
                      <div
                        className={`h-full rounded-full ${accent.bar}`}
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>

                    <Link
                      href="/student/lessons"
                      className="w-full text-xs font-medium py-2 rounded-lg border border-gray-200 text-gray-600 bg-gray-50 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 flex items-center justify-center gap-1.5 transition-all"
                    >
                      {progressPercent === 0 ? 'Start Lesson' : 'Continue Reading'}
                      <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-4 flex items-center gap-2 text-xs font-medium text-blue-600 bg-blue-50 rounded-lg px-3 py-2.5 border border-blue-100">
        <Sparkles size={13} />
        Lesson cards are synced with your latest backend progress.
      </div>
    </section>
  );
}
