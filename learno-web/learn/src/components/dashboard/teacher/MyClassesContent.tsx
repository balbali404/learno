'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Clock3, Loader2, Users } from 'lucide-react';
import { ApiError, teacherApi } from '@/lib/api';
import type { TeacherClassSummary } from '@/lib/api/types';
import { getStoredToken } from '@/lib/auth/storage';

const formatTime = (isoDate: string): string => {
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoDate));
  } catch {
    return '--:--';
  }
};

const formatSchedule = (
  schedule: TeacherClassSummary['schedules'][number] | undefined,
): string => {
  if (!schedule) {
    return 'No schedule';
  }

  return `${schedule.day} · ${formatTime(schedule.startTime)}-${formatTime(schedule.endTime)}`;
};

export function MyClassesContent() {
  const token = useMemo(() => getStoredToken(), []);
  const [classes, setClasses] = useState<TeacherClassSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    const loadClasses = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await teacherApi.getClasses();
        setClasses(response ?? []);
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError('Failed to load classes.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadClasses().catch(() => null);
  }, [token]);

  if (!token) {
    return (
      <div className="p-6 max-w-screen-xl mx-auto">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h1 className="text-xl font-bold text-slate-800">My Classes</h1>
          <p className="mt-2 text-sm text-slate-500">Sign in first to load your classes.</p>
          <Link
            href="/login"
            className="mt-4 inline-flex rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-600"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-screen-xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-800">My Classes</h1>
        <p className="text-sm text-slate-500 mt-1">Live data from `/teacher/classes`.</p>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {isLoading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500 flex items-center gap-2">
          <Loader2 size={16} className="animate-spin" />
          Loading classes...
        </div>
      ) : null}

      {!isLoading && classes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No classes assigned yet.
        </div>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {classes.map((item) => (
          <article
            key={item.id}
            className="bg-white rounded-xl border border-slate-100 overflow-hidden hover:border-slate-200 transition-all"
          >
            <div className="bg-[#54C3EF] px-5 py-4 text-white">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">{item.name}</h2>
                  <p className="text-white/80 text-sm mt-0.5">
                    {item.subjects.length > 0 ? item.subjects.join(', ') : 'No subjects yet'}
                  </p>
                </div>
                <span className="rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold">
                  Active
                </span>
              </div>

              <div className="mt-3 flex items-center gap-4 text-sm text-white/90">
                <span className="inline-flex items-center gap-1.5">
                  <Users size={13} className="text-white/80" />
                  {item.studentCount ?? 0} students
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 size={13} className="text-white/80" />
                  {formatSchedule(item.schedules[0])}
                </span>
              </div>
            </div>

            <div className="p-5 space-y-3">
              <div>
                <p className="text-xs text-slate-400">Weekly Schedules</p>
                <ul className="mt-1 space-y-1 text-sm text-slate-600">
                  {item.schedules.length === 0 ? (
                    <li>No schedules configured.</li>
                  ) : null}
                  {item.schedules.map((schedule, index) => (
                    <li key={`${schedule.day}-${index}`}>
                      {formatSchedule(schedule)}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-xs text-slate-400">Subjects</p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {item.subjects.length === 0 ? (
                    <span className="text-xs text-slate-400">No subjects</span>
                  ) : null}
                  {item.subjects.map((subject) => (
                    <span
                      key={`${item.id}-${subject}`}
                      className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600"
                    >
                      {subject}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
