"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  Search,
  Star,
  Clock,
  Zap,
  BookOpen,
  TrendingUp,
  Play,
  LayoutGrid,
  List,
  Loader2,
  RefreshCcw,
} from "lucide-react";
import { ApiError, studentApi } from "@/lib/api";
import type { LessonChapter, LessonItem } from "@/lib/api/types";
import { toast } from "sonner";
import { useStudentDashboardContext } from "../StudentContext";
import { LessonDetail } from "../lessons/LessonDetail";
import { getSubjectVisual } from "../lessons/lessonTheme";
import type {
  Lesson as LegacyLesson,
  Chapter as LegacyChapter,
  LessonBlock as LegacyLessonBlock,
} from "../data/lessonsData";

type ViewMode = "grid" | "list";

const SUBJECTS = ["All", "Biology", "Mathematics", "History", "Physics", "English"];
const DIFFICULTIES = ["All", "Beginner", "Intermediate", "Advanced"];

const RELATIVE_TIME = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

function toDifficultyLabel(value?: string): LegacyLesson["difficulty"] {
  if (value === "BEGINNER") return "Beginner";
  if (value === "ADVANCED") return "Advanced";
  return "Intermediate";
}

function toDifficultyApi(value: string): "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | undefined {
  if (value === "Beginner") return "BEGINNER";
  if (value === "Intermediate") return "INTERMEDIATE";
  if (value === "Advanced") return "ADVANCED";
  return undefined;
}

function toRelativeDate(dateLike?: string | null): string {
  if (!dateLike) return "Not started";
  const target = new Date(dateLike);
  if (Number.isNaN(target.getTime())) return "Recently";

  const now = Date.now();
  const diffMs = target.getTime() - now;
  const abs = Math.abs(diffMs);

  const minutes = Math.round(diffMs / (1000 * 60));
  if (abs < 1000 * 60 * 60) return RELATIVE_TIME.format(minutes, "minute");

  const hours = Math.round(diffMs / (1000 * 60 * 60));
  if (abs < 1000 * 60 * 60 * 24) return RELATIVE_TIME.format(hours, "hour");

  const days = Math.round(diffMs / (1000 * 60 * 60 * 24));
  if (abs < 1000 * 60 * 60 * 24 * 30) return RELATIVE_TIME.format(days, "day");

  const months = Math.round(diffMs / (1000 * 60 * 60 * 24 * 30));
  return RELATIVE_TIME.format(months, "month");
}

function parseKeyPoints(value: unknown): string[] {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter((item) => item.length > 0);
  }

  if (typeof value === "string") {
    return value
      .split(/\r?\n|•|-/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }

  return [];
}

function parseParagraphs(content?: string): string[] {
  if (!content) return [];

  return content
    .split(/\n\n+/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0);
}

function mapChapterBlocks(chapter: LessonChapter): LegacyLessonBlock[] {
  const blocks: LegacyLessonBlock[] = [];

  if (chapter.summary) {
    blocks.push({
      type: "callout",
      icon: "💡",
      title: "Summary",
      text: chapter.summary,
      color: "sky",
    });
  }

  if (chapter.keyInsight) {
    blocks.push({
      type: "callout",
      icon: "🎯",
      title: "Key Insight",
      text: chapter.keyInsight,
      color: "teal",
    });
  }

  const points = parseKeyPoints(chapter.keyPoints);
  if (points.length > 0) {
    blocks.push({ type: "heading", text: "Key Points" });
    blocks.push({ type: "list", items: points });
  }

  const paragraphs = parseParagraphs(chapter.content);
  if (paragraphs.length > 0) {
    blocks.push({ type: "heading", text: chapter.title });
    paragraphs.forEach((paragraph) => {
      blocks.push({ type: "paragraph", text: paragraph });
    });
  }

  if (blocks.length === 0) {
    blocks.push({
      type: "paragraph",
      text: "Lesson content will appear here once your teacher publishes the chapter text.",
    });
  }

  return blocks;
}

function parseKeyTerms(value: LessonItem["keyVocabulary"]): Array<{ term: string; definition: string }> {
  return (value ?? [])
    .map((entry) => {
      if (typeof entry === "string") {
        return { term: entry, definition: "" };
      }

      if (!entry || typeof entry !== "object") {
        return null;
      }

      const term = String(entry.term ?? "").trim();
      const definition = String(entry.definition ?? "").trim();
      if (!term) return null;

      return { term, definition };
    })
    .filter((item): item is { term: string; definition: string } => item !== null)
    .slice(0, 6);
}

function toLegacyLesson(
  detail: LessonItem,
  listItem?: LessonItem,
): { lesson: LegacyLesson; chapterRewards: Record<string, number> } {
  const subject = detail.subject?.name ?? listItem?.subject?.name ?? "General";
  const visual = getSubjectVisual(subject);

  const detailChapters = (detail.chapters ?? []).slice().sort((a, b) => a.chapterNumber - b.chapterNumber);
  const listChapters = (listItem?.chapters ?? []).slice().sort((a, b) => a.chapterNumber - b.chapterNumber);
  const chaptersSource = detailChapters.length > 0 ? detailChapters : listChapters;
  const lessonTotalMinutes = detail.totalDurationMin ?? listItem?.totalDurationMin ?? 0;
  const sharedChapterMinutes = Math.max(
    1,
    Math.round((lessonTotalMinutes || 5 * Math.max(1, chaptersSource.length)) / Math.max(1, chaptersSource.length)),
  );

  const completedIds = new Set(
    (detail.studentProgress?.completedChapterIds ?? listItem?.studentProgress?.completedChapterIds ?? [])
      .filter((id): id is string => typeof id === "string" && id.length > 0),
  );

  const chapterRewards: Record<string, number> = {};
  const mappedChapters: LegacyChapter[] = chaptersSource.map((chapter) => {
    chapterRewards[chapter.id] = Math.max(5, chapter.xpReward ?? 10);

    return {
      id: chapter.id,
      title: chapter.title,
      duration:
        chapter.durationMin ??
        Math.max(1, Math.round((chapter.readingTimeSec ?? sharedChapterMinutes * 60) / 60)),
      completed: completedIds.has(chapter.id),
      content: mapChapterBlocks(chapter),
    };
  });

  const keyTerms = parseKeyTerms(detail.keyVocabulary ?? listItem?.keyVocabulary);

  const keyPoints =
    (detail.learningObjectives ?? listItem?.learningObjectives ?? []).slice(0, 6)
      .filter((item): item is string => typeof item === "string" && item.trim().length > 0);

  const progressFromApi =
    detail.studentProgress?.progressPercent ??
    listItem?.studentProgress?.progressPercent ??
    0;

  const fallbackProgress =
    mappedChapters.length > 0
      ? Math.round((mappedChapters.filter((chapter) => chapter.completed).length / mappedChapters.length) * 100)
      : 0;

  const progress = Math.max(progressFromApi, fallbackProgress);

  const totalDuration =
    detail.totalDurationMin ??
    listItem?.totalDurationMin ??
    mappedChapters.reduce((sum, chapter) => sum + chapter.duration, 0);

  const lesson: LegacyLesson = {
    id: detail.id,
    title: detail.title,
    subject,
    emoji: visual.emoji,
    gradient: visual.gradient,
    cardGradient: visual.cardGradient,
    accentBg: visual.accentBg,
    accentText: visual.accentText,
    accentBorder: visual.accentBorder,
    progress,
    totalDuration,
    lastStudied: toRelativeDate(listItem?.createdAt ?? detail.createdAt),
    difficulty: toDifficultyLabel(detail.difficulty),
    xp: detail.totalXP ?? listItem?.totalXP ?? 100,
    rating: detail.rating ?? listItem?.rating ?? 0,
    totalStudents: detail.studentsEnrolled ?? listItem?.studentsEnrolled ?? 0,
    summary:
      detail.description ??
      listItem?.description ??
      "Work chapter by chapter and complete the full lesson to maximize XP gains.",
    keyPoints:
      keyPoints.length > 0
        ? keyPoints
        : [
            "Read each chapter carefully before completion.",
            "Use Focus Mode to avoid distractions.",
            "Finish all chapters to complete the lesson.",
          ],
    keyTerms:
      keyTerms.length > 0
        ? keyTerms
        : [
            { term: "Progress", definition: "Your chapter completion percentage for this lesson." },
            { term: "Chapter XP", definition: "XP earned each time you complete a chapter." },
            { term: "Completion", definition: "All chapters must be completed to finish the lesson." },
          ],
    chapters:
      mappedChapters.length > 0
        ? mappedChapters
        : [
            {
              id: `${detail.id}-chapter-1`,
              title: "Lesson Overview",
              duration: 5,
              completed: false,
              content: [
                {
                  type: "paragraph",
                  text: "This lesson is available, but chapter content is not yet ready.",
                },
              ],
            },
          ],
  };

  return {
    lesson,
    chapterRewards,
  };
}

function LessonCard({
  lesson,
  onOpen,
  viewMode,
  isOpening,
}: {
  lesson: LessonItem;
  onOpen: () => void;
  viewMode: ViewMode;
  isOpening: boolean;
}) {
  const subject = lesson.subject?.name ?? "General";
  const visual = getSubjectVisual(subject);
  const progress = lesson.studentProgress?.progressPercent ?? 0;
  const totalDuration = lesson.totalDurationMin ?? 0;
  const totalStudents = lesson.studentsEnrolled ?? lesson._count?.progress ?? 0;
  const difficulty = toDifficultyLabel(lesson.difficulty);

  const difficultyStyle = {
    Beginner: "bg-green-50 text-green-700 border-green-200",
    Intermediate: "bg-amber-50 text-amber-700 border-amber-200",
    Advanced: "bg-red-50 text-red-700 border-red-200",
  }[difficulty];

  if (viewMode === "list") {
    return (
      <button
        type="button"
        onClick={onOpen}
        className="w-full group bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-4 hover:border-gray-300 hover:shadow-sm transition-all"
      >
        <div className={`w-1 self-stretch rounded-full ${visual.barColor} shrink-0`} />

        <div className="w-14 h-14 rounded-xl overflow-hidden border border-gray-100 shrink-0 relative bg-gray-50">
          <Image src={visual.coverImage} alt={`${subject} cover`} fill sizes="56px" className="object-cover" />
        </div>

        <div className="flex-1 min-w-0 text-left">
          <div className="flex items-center gap-2 mb-0.5">
            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${difficultyStyle}`}>
              {difficulty}
            </span>
            <span className="text-[11px] text-gray-400">{subject}</span>
          </div>
          <p className="text-sm font-semibold text-gray-800 truncate">{lesson.title}</p>
          <p className="text-xs text-gray-500 truncate mt-0.5">
            {lesson.description ?? "Open this lesson to view chapters and track progress."}
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-center hidden sm:block">
            <p className="text-sm font-semibold text-gray-800">{progress}%</p>
            <p className="text-[10px] text-gray-400">done</p>
          </div>
          <div className="w-20 hidden md:block">
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${visual.barColor}`} style={{ width: `${progress}%` }} />
            </div>
            <p className="text-[10px] text-gray-400 mt-1 text-right">{totalDuration}m</p>
          </div>
          <span className={`p-2 rounded-lg ${visual.barColor} text-white transition-opacity`}>
            {isOpening ? <Loader2 size={13} className="animate-spin" /> : <Play size={13} strokeWidth={2} fill="currentColor" />}
          </span>
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      className="w-full text-left group bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-gray-300 hover:shadow-md transition-all flex flex-col"
    >
      <div className="relative h-36 border-b border-gray-100 overflow-hidden">
        <Image
          src={visual.coverImage}
          alt={`${subject} lesson cover`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className="object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/15 to-transparent" />
        <div className={`absolute top-0 left-0 right-0 h-0.5 ${visual.barColor}`} />

        <div className="absolute top-3 left-3">
          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-md border bg-white/95 backdrop-blur ${difficultyStyle}`}>
            {difficulty}
          </span>
        </div>

        <div className="absolute top-3 right-3">
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-white/95 border border-gray-200 text-gray-600 flex items-center gap-1">
            <Star size={8} fill="currentColor" className="text-amber-400" />
            {lesson.rating && lesson.rating > 0 ? lesson.rating.toFixed(1) : "New"}
          </span>
        </div>

        <div className="absolute left-3 bottom-3 inline-flex items-center gap-2 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700 border border-white/80">
          <span>{visual.emoji}</span>
          {subject}
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black/15">
          <div className={`h-full ${visual.barColor}`} style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="p-4 flex flex-col gap-3 flex-1">
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-md ${visual.badgeColor}`}>
              {subject}
            </span>
            <span className="text-[11px] text-gray-400 flex items-center gap-1">
              <Clock size={10} strokeWidth={2} /> {totalDuration}m
            </span>
          </div>

          <h3 className="text-sm font-semibold text-gray-800 leading-snug">{lesson.title}</h3>
          <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
            {lesson.description ?? "Open this lesson to read chapter content and complete progress."}
          </p>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-gray-400">
          <span className="flex items-center gap-1">
            <BookOpen size={10} strokeWidth={2} /> {(lesson.chapters ?? []).length} ch.
          </span>
          <span className="flex items-center gap-1">
            <Zap size={10} strokeWidth={2} className="text-amber-400" /> +{lesson.totalXP ?? 0} XP
          </span>
          <span className="flex items-center gap-1">
            <TrendingUp size={10} strokeWidth={2} /> {totalStudents.toLocaleString()}
          </span>
        </div>

        <div className="mt-auto">
          <div className="flex justify-between text-[11px] text-gray-500 mb-1">
            <span>Progress</span>
            <span className="font-medium text-gray-700">{progress}%</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-3">
            <div className={`h-full rounded-full ${visual.barColor}`} style={{ width: `${progress}%` }} />
          </div>
        </div>

        <span className={`w-full py-2 rounded-lg text-xs font-medium text-white ${visual.barColor} flex items-center justify-center gap-1.5`}>
          {isOpening ? (
            <>
              <Loader2 size={12} className="animate-spin" /> Opening...
            </>
          ) : progress > 0 ? (
            <>
              <Play size={12} fill="currentColor" strokeWidth={2} /> Continue
            </>
          ) : (
            <>
              <Zap size={12} strokeWidth={2} /> Start Lesson
            </>
          )}
        </span>
      </div>
    </button>
  );
}

export function MyLessonsPage() {
  const { refresh, isLoading: dashboardLoading, error: dashboardError } = useStudentDashboardContext();

  const [lessons, setLessons] = useState<LessonItem[]>([]);
  const [isLoadingLessons, setIsLoadingLessons] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const [selectedLesson, setSelectedLesson] = useState<LegacyLesson | null>(null);
  const [selectedChapterRewards, setSelectedChapterRewards] = useState<Record<string, number>>({});
  const [openingLessonId, setOpeningLessonId] = useState<string | null>(null);

  const loadLessons = useCallback(
    async (silent = false) => {
      if (!silent) setIsLoadingLessons(true);

      try {
        const response = await studentApi.getLessons({
          page: 1,
          limit: 50,
          difficulty: toDifficultyApi(difficulty),
        });
        setLessons(response.lessons ?? []);
        setLoadError(null);
      } catch (err) {
        if (err instanceof ApiError) {
          setLoadError(err.message);
        } else {
          setLoadError("Failed to fetch lessons");
        }
      } finally {
        if (!silent) setIsLoadingLessons(false);
      }
    },
    [difficulty],
  );

  useEffect(() => {
    loadLessons().catch(() => null);
  }, [loadLessons]);

  const filteredLessons = useMemo(() => {
    return lessons.filter((lesson) => {
      const lessonSubject = lesson.subject?.name ?? "General";

      if (
        search &&
        !lesson.title.toLowerCase().includes(search.toLowerCase()) &&
        !lessonSubject.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }

      if (subject !== "All" && lessonSubject !== subject) {
        return false;
      }

      if (difficulty !== "All" && toDifficultyLabel(lesson.difficulty) !== difficulty) {
        return false;
      }

      return true;
    });
  }, [lessons, search, subject, difficulty]);

  const stats = useMemo(() => {
    if (lessons.length === 0) {
      return {
        averageProgress: 0,
        inProgress: 0,
        completed: 0,
      };
    }

    const progressValues = lessons.map((lesson) => lesson.studentProgress?.progressPercent ?? 0);
    const averageProgress = Math.round(progressValues.reduce((sum, value) => sum + value, 0) / progressValues.length);
    const completed = progressValues.filter((value) => value >= 100).length;
    const inProgress = progressValues.filter((value) => value > 0 && value < 100).length;

    return { averageProgress, inProgress, completed };
  }, [lessons]);

  const openLesson = async (listLesson: LessonItem) => {
    setOpeningLessonId(listLesson.id);

    try {
      await studentApi.startLesson({ lessonId: listLesson.id });
      const detail = await studentApi.getLessonDetail(listLesson.id);

      const { lesson, chapterRewards } = toLegacyLesson(detail, listLesson);
      setSelectedLesson(lesson);
      setSelectedChapterRewards(chapterRewards);

      setLoadError(null);
      await refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        setLoadError(err.message);
        toast.error(err.message);
      } else {
        setLoadError("Failed to open lesson");
        toast.error("Failed to open lesson");
      }
    } finally {
      setOpeningLessonId(null);
    }
  };

  const handleDetailProgressSaved = async () => {
    await loadLessons(true);
    await refresh();

    if (selectedLesson) {
      try {
        const refreshed = await studentApi.getLessonDetail(selectedLesson.id);
        const listItem = lessons.find((lesson) => lesson.id === selectedLesson.id);
        const { lesson, chapterRewards } = toLegacyLesson(refreshed, listItem);
        setSelectedLesson(lesson);
        setSelectedChapterRewards(chapterRewards);
      } catch {
        // keep current lesson in UI if background refresh fails
      }
    }
  };

  if (selectedLesson) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden rounded-xl border border-gray-200 bg-white min-h-[calc(100vh-10rem)]"
      >
        <LessonDetail
          lesson={selectedLesson}
          chapterRewards={selectedChapterRewards}
          onProgressSaved={() => {
            void handleDetailProgressSaved();
          }}
          onBack={() => setSelectedLesson(null)}
        />
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-28">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-50 rounded-lg">
            <BookOpen size={18} className="text-blue-500" strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-gray-900" style={{ fontWeight: 700, fontSize: "1.25rem" }}>
              My Lessons
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">Open a lesson to read chapter content and complete it chapter-by-chapter.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {[
            { label: "Avg. Progress", value: `${stats.averageProgress}%` },
            { label: "In Progress", value: `${stats.inProgress}` },
            { label: "Completed", value: `${stats.completed}` },
          ].map((item) => (
            <div key={item.label} className="hidden sm:block text-center bg-white border border-gray-200 rounded-xl px-4 py-2.5">
              <p className="text-sm font-semibold text-gray-800">{item.value}</p>
              <p className="text-[10px] text-gray-400">{item.label}</p>
            </div>
          ))}

          <button
            type="button"
            onClick={async () => {
              setIsRefreshing(true);
              await loadLessons(true);
              await refresh();
              setIsRefreshing(false);
            }}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-60"
          >
            {isRefreshing ? <Loader2 size={14} className="animate-spin" /> : <RefreshCcw size={14} />}
            Refresh
          </button>
        </div>
      </div>

      {(loadError || dashboardError) ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {loadError ?? dashboardError}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" strokeWidth={2} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search lessons..."
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-white border border-gray-200 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
          {SUBJECTS.map((item) => (
            <button
              key={item}
              onClick={() => setSubject(item)}
              className={`shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg border transition-all ${
                subject === item
                  ? "bg-blue-500 text-white border-blue-500"
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <select
            value={difficulty}
            onChange={(event) => setDifficulty(event.target.value)}
            className="text-xs font-medium px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-600 focus:outline-none focus:border-blue-400 cursor-pointer"
          >
            {DIFFICULTIES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <div className="flex items-center bg-white border border-gray-200 rounded-lg p-0.5 gap-0.5">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-md transition-all ${
                viewMode === "grid" ? "bg-blue-500 text-white" : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <LayoutGrid size={14} strokeWidth={2} />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-md transition-all ${
                viewMode === "list" ? "bg-blue-500 text-white" : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <List size={14} strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between -mt-2">
        <p className="text-xs text-gray-500">
          <span className="font-semibold text-gray-700">{filteredLessons.length}</span> lesson
          {filteredLessons.length !== 1 ? "s" : ""} found
        </p>
      </div>

      <AnimatePresence mode="wait">
        {isLoadingLessons || (dashboardLoading && lessons.length === 0) ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <Loader2 size={28} className="animate-spin text-blue-500 mb-3" />
            <h3 className="text-lg font-semibold text-gray-700 mb-1">Loading your lessons</h3>
            <p className="text-sm text-gray-400">Syncing your latest class content...</p>
          </motion.div>
        ) : filteredLessons.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-lg font-semibold text-gray-700 mb-1">No lessons found</h3>
            <p className="text-sm text-gray-400">Try a different search or filter</p>
          </motion.div>
        ) : (
          <div className={viewMode === "grid" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" : "flex flex-col gap-2"}>
            {filteredLessons.map((lesson, index) => (
              <motion.div
                key={lesson.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
              >
                <LessonCard
                  lesson={lesson}
                  viewMode={viewMode}
                  isOpening={openingLessonId === lesson.id}
                  onOpen={() => {
                    void openLesson(lesson);
                  }}
                />
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
