"use client";

import { useState, useEffect, useCallback } from 'react';
import { studentApi } from '@/lib/api';
import type {
  StudentDashboardResponse,
  StudentXP,
  LessonProgress,
  Lesson,
  Achievement,
} from '@/lib/api';

// ==================== Student Dashboard Hook ====================
export function useStudentDashboard() {
  const [data, setData] = useState<StudentDashboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchDashboard = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await studentApi.getDashboard();
      setData(response);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch dashboard'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return { data, isLoading, error, refetch: fetchDashboard };
}

// ==================== Student XP Hook ====================
export function useStudentXP() {
  const [xp, setXP] = useState<StudentXP | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchXP = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await studentApi.getXP();
      setXP(response);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch XP'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchXP();
  }, [fetchXP]);

  return { xp, isLoading, error, refetch: fetchXP };
}

// ==================== Student Progress Hook ====================
export function useStudentProgress() {
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchProgress = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await studentApi.getProgress();
      setProgress(response);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch progress'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  return { progress, isLoading, error, refetch: fetchProgress };
}

// ==================== Available Lessons Hook ====================
export function useLessons(params?: {
  subjectId?: string;
  difficulty?: string;
  page?: number;
  limit?: number;
}) {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchLessons = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await studentApi.getLessons(params);
      setLessons(response.lessons);
      setPagination(response.pagination);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch lessons'));
    } finally {
      setIsLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchLessons();
  }, [fetchLessons]);

  return { lessons, pagination, isLoading, error, refetch: fetchLessons };
}

// ==================== Single Lesson Hook ====================
export function useLesson(lessonId: string | null) {
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchLesson = useCallback(async () => {
    if (!lessonId) return;

    try {
      setIsLoading(true);
      const response = await studentApi.getLesson(lessonId);
      setLesson(response);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch lesson'));
    } finally {
      setIsLoading(false);
    }
  }, [lessonId]);

  useEffect(() => {
    fetchLesson();
  }, [fetchLesson]);

  return { lesson, isLoading, error, refetch: fetchLesson };
}

// ==================== Achievements Hook ====================
export function useAchievements() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAchievements = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await studentApi.getAchievements();
      setAchievements(response);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch achievements'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const markAsSeen = useCallback(async (achievementId: string) => {
    await studentApi.markAchievementSeen(achievementId);
    setAchievements((prev) =>
      prev.map((a) => (a.id === achievementId ? { ...a, isNew: false } : a))
    );
  }, []);

  useEffect(() => {
    fetchAchievements();
  }, [fetchAchievements]);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const newAchievements = achievements.filter((a) => a.isNew);

  return { achievements, unlockedCount, newAchievements, isLoading, error, refetch: fetchAchievements, markAsSeen };
}

// ==================== Lesson Actions Hook ====================
export function useLessonActions() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const startLesson = useCallback(async (lessonId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      return await studentApi.startLesson(lessonId);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to start lesson'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const completeChapter = useCallback(async (chapterId: string, timeSpentMin: number) => {
    setIsLoading(true);
    setError(null);
    try {
      return await studentApi.completeChapter(chapterId, timeSpentMin);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to complete chapter'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const rateLesson = useCallback(async (lessonId: string, rating: number) => {
    setIsLoading(true);
    setError(null);
    try {
      return await studentApi.rateLesson(lessonId, rating);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to rate lesson'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { startLesson, completeChapter, rateLesson, isLoading, error };
}
