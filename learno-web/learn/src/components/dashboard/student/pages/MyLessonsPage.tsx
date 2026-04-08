"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Brain,
  CheckCircle2,
  ChevronLeft,
  Eye,
  Filter,
  Loader2,
  Play,
  Search,
  Star,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { ApiError, studentApi } from "@/lib/api";
import type { LessonItem } from "@/lib/api/types";
import { useStudentDashboardContext } from "../StudentContext";

interface LessonCardItem {
  id: string;
  title: string;
  subject: string;
  durationMin: number;
  progress: number;
  description: string;
  tags: string[];
  xp: number;
}

interface LessonDetailChapter {
  id: string;
  title: string;
  durationMin: number;
  xpReward: number;
  summary: string | null;
  completed: boolean;
}

interface LessonDetailItem extends LessonCardItem {
  chapters: LessonDetailChapter[];
  completedChapterIds: string[];
  isCompleted: boolean;
  rating: number | null;
}

const subjectAccents: Record<string, { bg: string; text: string; border: string }> = {
  Biology: { bg: "#EAF4FB", text: "#51B8B8", border: "#D6EAF8" },
  Mathematics: { bg: "#EAF4FB", text: "#6FA8DC", border: "#D6EAF8" },
  History: { bg: "#EAF4FB", text: "#8FB8E0", border: "#D6EAF8" },
  Physics: { bg: "#EAF4FB", text: "#6FA8DC", border: "#D6EAF8" },
  English: { bg: "#EAF4FB", text: "#A7C7E7", border: "#D6EAF8" },
  General: { bg: "#EAF4FB", text: "#6FA8DC", border: "#D6EAF8" },
};

function mapLesson(item: LessonItem): LessonCardItem {
  const subject = item.subject?.name ?? "General";
  const objectives =
    item.learningObjectives
      ?.filter((entry) => typeof entry === "string" && entry.trim().length > 0)
      .slice(0, 3) ?? [];

  return {
    id: item.id,
    title: item.title,
    subject,
    durationMin: item.totalDurationMin ?? 20,
    progress: Math.max(0, Math.min(100, item.studentProgress?.progressPercent ?? 0)),
    description:
      item.description ??
      "Open this lesson to read chapter summaries and continue your progress.",
    tags: objectives.length > 0 ? objectives : [subject, "Lesson", "Practice"],
    xp: item.totalXP ?? 35,
  };
}

function mapLessonDetail(item: LessonItem, rating: number | null): LessonDetailItem {
  const base = mapLesson(item);
  const completedChapterIds = item.studentProgress?.completedChapterIds ?? [];

  return {
    ...base,
    chapters: (item.chapters ?? []).map((chapter) => ({
      id: chapter.id,
      title: chapter.title,
      durationMin: Math.max(1, chapter.durationMin ?? 5),
      xpReward: Math.max(5, chapter.xpReward ?? 20),
      summary: chapter.summary ?? null,
      completed: completedChapterIds.includes(chapter.id),
    })),
    completedChapterIds,
    isCompleted: Boolean(item.studentProgress?.isCompleted),
    rating,
  };
}

function formatTimer(totalSec: number) {
  const minutes = Math.floor(totalSec / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSec % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function FocusMode({ lesson, onExit }: { lesson: LessonCardItem; onExit: () => void }) {
  const [focusSec, setFocusSec] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) {
      return;
    }

    const interval = setInterval(() => {
      setFocusSec((value) => value + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [running]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-[#0D1B2A] px-6">
      <button
        type="button"
        onClick={onExit}
        className="absolute right-6 top-6 inline-flex items-center gap-2 rounded-full bg-[#1E2D3D] px-4 py-2 text-sm text-[#8FB8E0]"
      >
        <X size={14} />
        Exit Focus
      </button>

      <h2 className="max-w-xl text-center text-2xl font-bold text-white">{lesson.title}</h2>
      <p className="max-w-sm text-center text-sm text-[#6FA8DC]">{lesson.description}</p>

      <div className="font-mono text-6xl font-bold" style={{ color: running ? "#6FA8DC" : "#3D5166" }}>
        {formatTimer(focusSec)}
      </div>

      <button
        type="button"
        onClick={() => setRunning((value) => !value)}
        className="rounded-full bg-[#6FA8DC] px-8 py-3 text-sm font-semibold text-white transition-transform hover:scale-105"
      >
        {running ? "Pause" : "Start Focus Timer"}
      </button>

      <div className="w-full max-w-sm rounded-2xl border border-[#2A3F55] bg-[#1E2D3D] p-4">
        <div className="mb-2 flex items-center gap-2">
          <Eye size={14} className="text-[#6FA8DC]" />
          <span className="text-xs font-semibold text-[#8FB8E0]">Smart Attention Tracker</span>
        </div>

        <div className="h-2 rounded-full bg-[#2A3F55]">
          <div className="h-2 rounded-full bg-[#6FA8DC]" style={{ width: "87%" }} />
        </div>

        <p className="mt-2 text-xs text-[#6FA8DC]">87% focus score. Keep your steady pace.</p>
      </div>
    </div>
  );
}

function LessonDetail({
  lesson,
  onClose,
  onFocus,
  onContinue,
  isStarting,
  onCompleteChapter,
  isCompletingChapterId,
  onRate,
  isRating,
}: {
  lesson: LessonDetailItem;
  onClose: () => void;
  onFocus: () => void;
  onContinue: () => void;
  isStarting: boolean;
  onCompleteChapter: (chapterId: string, durationMin: number) => void;
  isCompletingChapterId: string | null;
  onRate: (rating: number) => void;
  isRating: boolean;
}) {
  const accent = subjectAccents[lesson.subject] ?? subjectAccents.General;
  const completedChapters = lesson.chapters.filter((chapter) => chapter.completed).length;

  return (
    <section className="rounded-2xl border border-[#D6EAF8] bg-white p-6">
      <button
        type="button"
        onClick={onClose}
        className="mb-4 inline-flex items-center gap-1 text-xs text-[#6FA8DC] transition-opacity hover:opacity-75"
      >
        <ChevronLeft size={14} />
        Back to lessons
      </button>

      <div className="mb-4 flex items-center gap-4">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-xl text-sm font-semibold"
          style={{ background: accent.bg, color: accent.text }}
        >
          {lesson.subject.slice(0, 2).toUpperCase()}
        </div>

        <div>
          <h2 className="text-base font-bold text-[#2F3A4A]">{lesson.title}</h2>
          <p className="text-xs text-[#8FB8E0]">
            {lesson.subject} - {lesson.durationMin} min
          </p>
        </div>

        <span className="ml-auto rounded-full bg-[#EAF4FB] px-2 py-0.5 text-xs text-[#6FA8DC]">
          +{lesson.xp} XP
        </span>
      </div>

      <p className="mb-4 text-sm text-[#2F3A4A]">{lesson.description}</p>

      <div className="mb-4">
        <div className="mb-1 flex items-center justify-between text-xs text-[#8FB8E0]">
          <span>Progress</span>
          <span>{lesson.progress}%</span>
        </div>
        <div className="h-2 rounded-full bg-[#EAF4FB]">
          <div className="h-2 rounded-full bg-[#51B8B8]" style={{ width: `${lesson.progress}%` }} />
        </div>
        <p className="mt-1 text-[11px] text-[#8FB8E0]">
          {completedChapters}/{lesson.chapters.length} chapters completed
        </p>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {lesson.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full border px-2.5 py-0.5 text-xs"
            style={{ background: accent.bg, color: accent.text, borderColor: accent.border }}
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mb-5 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#8FB8E0]">Chapters</p>

        {lesson.chapters.length > 0 ? (
          lesson.chapters.map((chapter, index) => (
            <div
              key={chapter.id}
              className="rounded-lg border border-[#D6EAF8] bg-[#F7FBFF] px-3 py-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#2F3A4A]">
                    {index + 1}. {chapter.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#8FB8E0]">
                    {chapter.durationMin} min - +{chapter.xpReward} XP
                  </p>
                  {chapter.summary ? (
                    <p className="mt-1 text-xs text-[#6FA8DC]">{chapter.summary}</p>
                  ) : null}
                </div>

                {chapter.completed ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF4FB] px-2 py-1 text-[11px] font-semibold text-[#51B8B8]">
                    <CheckCircle2 size={12} /> Done
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onCompleteChapter(chapter.id, chapter.durationMin)}
                    disabled={isCompletingChapterId !== null}
                    className="rounded-lg border border-[#C2DFF5] bg-white px-3 py-1.5 text-xs font-semibold text-[#4A8CC0] transition-colors hover:bg-[#EAF4FB] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isCompletingChapterId === chapter.id ? "Saving..." : "Complete"}
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-lg border border-dashed border-[#D6EAF8] bg-[#F7FBFF] px-3 py-4 text-xs text-[#8FB8E0]">
            No chapters available for this lesson.
          </div>
        )}
      </div>

      <div className="mb-5 rounded-lg border border-[#D6EAF8] bg-[#F7FBFF] px-3 py-3">
        <p className="text-xs font-semibold text-[#2F3A4A]">Rate this lesson</p>
        <p className="mt-0.5 text-[11px] text-[#8FB8E0]">
          {lesson.isCompleted
            ? "Your rating helps improve recommendations."
            : "Finish all chapters to submit a rating."}
        </p>

        <div className="mt-2 inline-flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, index) => {
            const value = index + 1;
            const active = (lesson.rating ?? 0) >= value;

            return (
              <button
                key={value}
                type="button"
                onClick={() => onRate(value)}
                disabled={!lesson.isCompleted || isRating}
                className="rounded-md p-1 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Star
                  size={16}
                  fill={active ? "#6FA8DC" : "transparent"}
                  color="#6FA8DC"
                />
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onContinue}
          disabled={isStarting}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#51B8B8] py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-65"
        >
          {isStarting ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
          Continue Lesson
        </button>

        <button
          type="button"
          onClick={onFocus}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#C2DFF5] bg-[#EAF4FB] px-4 py-2.5 text-sm font-semibold text-[#51B8B8] transition-opacity hover:opacity-90"
        >
          <Brain size={14} />
          Focus Mode
        </button>
      </div>
    </section>
  );
}

export function MyLessonsPage() {
  const { refresh, allProgress } = useStudentDashboardContext();

  const [lessons, setLessons] = useState<LessonCardItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeSubject, setActiveSubject] = useState("All");
  const [search, setSearch] = useState("");

  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<LessonDetailItem | null>(null);
  const [isLoadingLessonDetail, setIsLoadingLessonDetail] = useState(false);
  const [isCompletingChapterId, setIsCompletingChapterId] = useState<string | null>(null);
  const [isRating, setIsRating] = useState(false);

  const [focusLesson, setFocusLesson] = useState<LessonCardItem | null>(null);
  const [isStartingLesson, setIsStartingLesson] = useState(false);

  const loadLessons = useCallback(async () => {
    setIsLoading(true);

    try {
      const response = await studentApi.getLessons({ page: 1, limit: 50 });
      setLessons((response.lessons ?? []).map(mapLesson));
      setLoadError(null);
    } catch (error) {
      if (error instanceof ApiError) {
        setLoadError(error.message);
      } else {
        setLoadError("Could not load lessons.");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadLessonDetail = useCallback(
    async (lessonId: string) => {
      setIsLoadingLessonDetail(true);

      try {
        const detail = await studentApi.getLessonDetail(lessonId);
        const progressRow = allProgress.find((item) => item.lessonId === lessonId);
        setSelectedLesson(mapLessonDetail(detail, progressRow?.rating ?? null));
        setLoadError(null);
      } catch (error) {
        if (error instanceof ApiError) {
          toast.error(error.message);
        } else {
          toast.error("Could not load lesson details.");
        }

        setSelectedLessonId(null);
        setSelectedLesson(null);
      } finally {
        setIsLoadingLessonDetail(false);
      }
    },
    [allProgress],
  );

  useEffect(() => {
    loadLessons().catch(() => null);
  }, [loadLessons]);

  const subjects = useMemo(() => {
    const options = Array.from(new Set(lessons.map((lesson) => lesson.subject))).sort();
    return ["All", ...options];
  }, [lessons]);

  const filteredLessons = useMemo(() => {
    return lessons.filter((lesson) => {
      const matchesSubject = activeSubject === "All" || lesson.subject === activeSubject;
      const query = search.trim().toLowerCase();
      const matchesSearch =
        query.length === 0 ||
        lesson.title.toLowerCase().includes(query) ||
        lesson.subject.toLowerCase().includes(query);

      return matchesSubject && matchesSearch;
    });
  }, [activeSubject, lessons, search]);

  const completedLessons = useMemo(
    () => lessons.filter((lesson) => lesson.progress >= 100).length,
    [lessons],
  );

  const openLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    void loadLessonDetail(lessonId);
  };

  const closeLesson = () => {
    setSelectedLessonId(null);
    setSelectedLesson(null);
  };

  const startLesson = async (lessonId: string) => {
    setIsStartingLesson(true);

    try {
      await studentApi.startLesson({ lessonId });
      toast.success("Lesson started.");

      await refresh();
      await loadLessons();
      await loadLessonDetail(lessonId);
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.message);
      } else {
        toast.error("Could not start lesson right now.");
      }
    } finally {
      setIsStartingLesson(false);
    }
  };

  const completeChapter = async (chapterId: string, durationMin: number) => {
    if (!selectedLesson) {
      return;
    }

    setIsCompletingChapterId(chapterId);

    try {
      await studentApi.startLesson({ lessonId: selectedLesson.id });

      const response = await studentApi.completeChapter({
        chapterId,
        timeSpentMin: Math.max(1, Math.round(durationMin || 5)),
      });

      if (response.xpEarned > 0) {
        toast.success(`+${response.xpEarned} XP earned`);
      } else {
        toast.success("Chapter saved");
      }

      await refresh();
      await loadLessons();
      await loadLessonDetail(selectedLesson.id);
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.message);
      } else {
        toast.error("Could not save chapter completion.");
      }
    } finally {
      setIsCompletingChapterId(null);
    }
  };

  const rateLesson = async (rating: number) => {
    if (!selectedLesson) {
      return;
    }

    if (!selectedLesson.isCompleted) {
      toast.warning("Complete all chapters before rating this lesson.");
      return;
    }

    setIsRating(true);

    try {
      await studentApi.startLesson({ lessonId: selectedLesson.id });
      await studentApi.rateLesson({ lessonId: selectedLesson.id, rating });

      setSelectedLesson((current) => (current ? { ...current, rating } : current));
      toast.success("Rating submitted.");

      await refresh();
      await loadLessons();
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.message);
      } else {
        toast.error("Could not submit your rating.");
      }
    } finally {
      setIsRating(false);
    }
  };

  if (focusLesson) {
    return <FocusMode lesson={focusLesson} onExit={() => setFocusLesson(null)} />;
  }

  return (
    <div className="relative z-10 flex flex-col gap-6 pb-20">
      <div>
        <h1 className="text-2xl font-bold text-[#2F3A4A]">My Lessons</h1>
        <p className="mt-1 text-sm text-[#8FB8E0]">
          {lessons.length} lessons - {completedLessons} completed
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-[#D6EAF8] bg-white px-3 py-2.5">
          <Search size={15} className="text-[#8FB8E0]" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search lessons..."
            className="flex-1 bg-transparent text-sm text-[#2F3A4A] outline-none placeholder:text-[#A7C7E7]"
          />
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-[#D6EAF8] bg-white px-3 py-2.5 text-sm text-[#6FA8DC]">
          <Filter size={15} />
          Filter
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {subjects.map((subject) => (
          <button
            key={subject}
            type="button"
            onClick={() => setActiveSubject(subject)}
            className="rounded-full px-3 py-1.5 text-xs font-medium transition-all"
            style={{
              background: activeSubject === subject ? "#51B8B8" : "#FFFFFF",
              color: activeSubject === subject ? "#FFFFFF" : "#2F3A4A",
              border: `1px solid ${activeSubject === subject ? "#6FA8DC" : "#D6EAF8"}`,
            }}
          >
            {subject}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="rounded-xl border border-[#D6EAF8] bg-white px-4 py-8 text-center text-sm text-[#8FB8E0]">
          <Loader2 size={16} className="mx-auto mb-2 animate-spin" />
          Loading lessons...
        </div>
      ) : loadError ? (
        <div className="rounded-xl border border-[#D6EAF8] bg-white px-4 py-8 text-center text-sm text-[#8FB8E0]">
          {loadError}
        </div>
      ) : selectedLessonId ? (
        isLoadingLessonDetail || !selectedLesson ? (
          <div className="rounded-xl border border-[#D6EAF8] bg-white px-4 py-8 text-center text-sm text-[#8FB8E0]">
            <Loader2 size={16} className="mx-auto mb-2 animate-spin" />
            Loading lesson details...
          </div>
        ) : (
          <LessonDetail
            lesson={selectedLesson}
            onClose={closeLesson}
            onFocus={() => setFocusLesson(selectedLesson)}
            onContinue={() => void startLesson(selectedLesson.id)}
            isStarting={isStartingLesson}
            onCompleteChapter={(chapterId, durationMin) => void completeChapter(chapterId, durationMin)}
            isCompletingChapterId={isCompletingChapterId}
            onRate={(rating) => void rateLesson(rating)}
            isRating={isRating}
          />
        )
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredLessons.map((lesson) => {
            const accent = subjectAccents[lesson.subject] ?? subjectAccents.General;

            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => openLesson(lesson.id)}
                className="rounded-2xl border border-[#D6EAF8] bg-white p-4 text-left transition-all hover:scale-[1.01] hover:shadow-md"
              >
                <div className="mb-3 flex items-start gap-3">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[11px] font-semibold"
                    style={{ background: accent.bg, color: accent.text }}
                  >
                    {lesson.subject.slice(0, 2).toUpperCase()}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-[#2F3A4A]">{lesson.title}</p>
                    <p className="text-[10px] text-[#8FB8E0]">{lesson.subject}</p>
                  </div>

                  <span className="text-[10px] text-[#6FA8DC]">+{lesson.xp} XP</span>
                </div>

                <p className="mb-3 line-clamp-2 text-xs leading-relaxed text-[#8FB8E0]">
                  {lesson.description}
                </p>

                <div className="mb-1 flex items-center justify-between text-[11px] text-[#8FB8E0]">
                  <span>{lesson.durationMin} min</span>
                  <span>{lesson.progress}%</span>
                </div>

                <div className="h-1.5 rounded-full bg-[#EAF4FB]">
                  <div
                    className="h-1.5 rounded-full"
                    style={{ width: `${lesson.progress}%`, background: accent.text }}
                  />
                </div>
              </button>
            );
          })}

          {filteredLessons.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-[#D6EAF8] bg-white px-4 py-8 text-center text-sm text-[#8FB8E0]">
              No lessons match your filters.
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
