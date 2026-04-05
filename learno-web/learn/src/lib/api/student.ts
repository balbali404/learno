import { apiRequest } from "@/lib/api/http";
import type {
  LessonItem,
  Pagination,
  StudentLessonProgress,
  StudentXP,
} from "@/lib/api/types";

export interface GetLessonsQuery extends Record<string, string | number | boolean | undefined | null> {
  status?: string;
  subjectId?: string;
  difficulty?: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  page?: number;
  limit?: number;
}

export interface ApproveLessonInput {
  lessonId: string;
}

export interface RejectLessonInput {
  lessonId: string;
  reason: string;
}

export interface StartLessonInput {
  lessonId: string;
}

export interface CompleteChapterInput {
  chapterId: string;
  timeSpentMin: number;
}

export interface RateLessonInput {
  lessonId: string;
  rating: number;
}

export const studentApi = {
  getLessons(query?: GetLessonsQuery) {
    return apiRequest<{ lessons: LessonItem[]; pagination: Pagination }>("/student/lessons", {
      query,
    });
  },

  getDraftLessons() {
    return apiRequest<LessonItem[]>("/student/lessons/drafts");
  },

  getLessonDetail(lessonId: string) {
    return apiRequest<LessonItem>(`/student/lessons/${lessonId}`);
  },

  approveLesson(input: ApproveLessonInput) {
    return apiRequest<{ success: boolean; message: string; lesson: LessonItem }>(
      "/student/lessons/approve",
      {
        method: "POST",
        body: input,
      },
    );
  },

  rejectLesson(input: RejectLessonInput) {
    return apiRequest<{ success: boolean; message: string; lesson: LessonItem }>(
      "/student/lessons/reject",
      {
        method: "POST",
        body: input,
      },
    );
  },

  getDashboard() {
    return apiRequest<{
      xp: StudentXP;
      recentProgress: StudentLessonProgress[];
      newAchievements: Array<{
        id: string;
        achievementId: string;
        isNew: boolean;
        achievement: {
          name: string;
          description: string;
        };
      }>;
      availableLessonsCount: number;
    }>("/student/dashboard");
  },

  getXP() {
    return apiRequest<StudentXP>("/student/xp");
  },

  getProgress() {
    return apiRequest<StudentLessonProgress[]>("/student/progress");
  },

  startLesson(input: StartLessonInput) {
    return apiRequest<{
      success: boolean;
      progress: StudentLessonProgress;
      chapters: Array<{ id: string; chapterNumber: number; title: string; xpReward: number }>;
    }>("/student/lessons/start", {
      method: "POST",
      body: input,
    });
  },

  completeChapter(input: CompleteChapterInput) {
    return apiRequest<{
      success: boolean;
      xpEarned: number;
      totalXP: number;
      progressPercent: number;
      lessonCompleted: boolean;
      newAchievements: Array<{ id: string; name: string; xpReward: number }>;
    }>("/student/chapters/complete", {
      method: "POST",
      body: input,
    });
  },

  rateLesson(input: RateLessonInput) {
    return apiRequest<{ success: boolean; message: string }>("/student/lessons/rate", {
      method: "POST",
      body: input,
    });
  },

  getAchievements() {
    return apiRequest<
      Array<{
        id: string;
        name: string;
        description: string;
        icon?: string | null;
        xpReward: number;
        category: string;
        unlocked: boolean;
        unlockedAt?: string | null;
        isNew?: boolean;
      }>
    >("/student/achievements");
  },

  getUnlockedAchievements() {
    return apiRequest<
      Array<{
        id: string;
        studentId: string;
        achievementId: string;
        unlockedAt: string;
        xpAwarded: number;
        isNew: boolean;
        achievement: {
          id: string;
          name: string;
          description: string;
          icon?: string | null;
          xpReward: number;
        };
      }>
    >("/student/achievements/unlocked");
  },

  markAchievementSeen(achievementId: string) {
    return apiRequest<{ success: boolean }>(`/student/achievements/${achievementId}/seen`, {
      method: "PATCH",
    });
  },
};
