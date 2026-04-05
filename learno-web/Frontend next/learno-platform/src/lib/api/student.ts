// Student API Service
import { httpClient } from './client';
import type {
  StudentDashboardResponse,
  StudentXP,
  LessonProgress,
  Lesson,
  Chapter,
  Achievement,
} from './types';

export const studentApi = {
  // Get student dashboard data
  getDashboard: async (): Promise<StudentDashboardResponse> => {
    return httpClient.get('/student/dashboard');
  },

  // Get student's XP and level
  getXP: async (): Promise<StudentXP> => {
    return httpClient.get('/student/xp');
  },

  // Get student's lesson progress
  getProgress: async (): Promise<LessonProgress[]> => {
    return httpClient.get('/student/progress');
  },

  // Get lessons
  getLessons: async (params?: {
    status?: string;
    subjectId?: string;
    difficulty?: string;
    page?: number;
    limit?: number;
  }): Promise<{
    lessons: Lesson[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> => {
    return httpClient.get('/student/lessons', { params });
  },

  // Get draft lessons (Teacher only)
  getDraftLessons: async (): Promise<Lesson[]> => {
    return httpClient.get('/student/lessons/drafts');
  },

  // Get lesson details
  getLesson: async (lessonId: string): Promise<Lesson> => {
    return httpClient.get(`/student/lessons/${lessonId}`);
  },

  // Approve a draft lesson (Teacher only)
  approveLesson: async (lessonId: string): Promise<{
    success: boolean;
    message: string;
    lesson: Lesson;
  }> => {
    return httpClient.post('/student/lessons/approve', { lessonId });
  },

  // Reject a draft lesson (Teacher only)
  rejectLesson: async (lessonId: string, reason: string): Promise<{
    success: boolean;
    message: string;
    lesson: Lesson;
  }> => {
    return httpClient.post('/student/lessons/reject', { lessonId, reason });
  },

  // Start a lesson
  startLesson: async (lessonId: string): Promise<{
    success: boolean;
    progress: LessonProgress;
    chapters: Chapter[];
  }> => {
    return httpClient.post('/student/lessons/start', { lessonId });
  },

  // Complete a chapter
  completeChapter: async (chapterId: string, timeSpentMin: number): Promise<{
    success: boolean;
    xpEarned: number;
    totalXP: number;
    progressPercent: number;
    lessonCompleted: boolean;
    newAchievements?: { id: string; name: string; xpReward: number }[];
  }> => {
    return httpClient.post('/student/chapters/complete', { chapterId, timeSpentMin });
  },

  // Rate a lesson
  rateLesson: async (lessonId: string, rating: number): Promise<{
    success: boolean;
    message: string;
  }> => {
    return httpClient.post('/student/lessons/rate', { lessonId, rating });
  },

  // Get all achievements
  getAchievements: async (): Promise<Achievement[]> => {
    return httpClient.get('/student/achievements');
  },

  // Get unlocked achievements
  getUnlockedAchievements: async (): Promise<Array<{
    id: string;
    studentId: string;
    achievementId: string;
    unlockedAt: string;
    xpAwarded: number;
    isNew: boolean;
    achievement: Achievement;
  }>> => {
    return httpClient.get('/student/achievements/unlocked');
  },

  // Mark achievement as seen
  markAchievementSeen: async (achievementId: string): Promise<{ success: boolean }> => {
    return httpClient.patch(`/student/achievements/${achievementId}/seen`);
  },
};
