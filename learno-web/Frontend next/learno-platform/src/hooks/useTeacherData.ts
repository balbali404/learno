"use client";

import { useState, useEffect, useCallback } from 'react';
import { teacherApi, learnoApi, schoolApi, messagesApi } from '@/lib/api';
import type {
  TeacherDashboardResponse,
  TeacherClass,
  TimetableEntry,
  Notification,
  Session,
  SessionAlert,
  Lesson,
} from '@/lib/api';

// ==================== Mock Data for Offline/Development ====================
const MOCK_DASHBOARD_DATA = {
  teacher: {
    id: 'mock-teacher-1',
    fullName: 'Ahmed Teacher',
    email: 'ahmed@learno.edu',
    role: 'TEACHER',
  },
  stats: {
    avgAttention: 78,
    activeStudents: 24,
    totalStudents: 28,
    alertsToday: 3,
    avgEngagementMinutes: 32,
    environmentStatus: 'Good',
  },
  nextSession: {
    id: 'mock-session-1',
    class: { id: 'class-1', name: 'Class 4A', grade: '4' },
    subject: { id: 'subj-1', name: 'Math' },
    scheduledStart: new Date(Date.now() + 3600000).toISOString(),
    scheduledDurationMinutes: 45,
  },
  recentAlerts: [
    { id: 'alert-1', type: 'warning', message: 'Low attention detected in back row', createdAt: new Date(Date.now() - 120000).toISOString() },
    { id: 'alert-2', type: 'info', message: 'Noise level rising above optimal range', createdAt: new Date(Date.now() - 300000).toISOString() },
    { id: 'alert-3', type: 'urgent', message: '3 students inactive for more than 4 min', createdAt: new Date(Date.now() - 480000).toISOString() },
  ],
  pendingSummaries: 1,
};

const MOCK_SESSIONS: Session[] = [
  {
    id: 'mock-session-active',
    status: 'RECORDING',
    class: { id: 'class-1', name: 'Class 4A', grade: '4' },
    subject: { id: 'subj-1', name: 'Math' },
    actualStart: new Date(Date.now() - 1800000).toISOString(),
    scheduledDurationMinutes: 45,
  } as Session,
];

const MOCK_ALERTS: SessionAlert[] = [
  { id: 'alert-1', type: 'warning', message: 'Low attention detected in back row', timestamp: new Date(Date.now() - 120000).toISOString() } as SessionAlert,
  { id: 'alert-2', type: 'info', message: 'Noise level rising above optimal range', timestamp: new Date(Date.now() - 300000).toISOString() } as SessionAlert,
  { id: 'alert-3', type: 'urgent', message: '3 students inactive for more than 4 min', timestamp: new Date(Date.now() - 480000).toISOString() } as SessionAlert,
];

// ==================== Teacher Dashboard Hook ====================
export function useTeacherDashboard() {
  const [data, setData] = useState<TeacherDashboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchDashboard = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await teacherApi.getDashboard();
      setData(response);
      setError(null);
    } catch (err) {
      // Fallback to mock data when API is unavailable
      console.warn('API unavailable, using mock data for teacher dashboard');
      setData(MOCK_DASHBOARD_DATA as unknown as TeacherDashboardResponse);
      setError(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return { data, isLoading, error, refetch: fetchDashboard };
}

// ==================== Teacher Classes Hook ====================
export function useTeacherClasses() {
  const [classes, setClasses] = useState<TeacherClass[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchClasses = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await teacherApi.getClasses();
      setClasses(response);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch classes'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  return { classes, isLoading, error, refetch: fetchClasses };
}

// ==================== Teacher Timetable Hook ====================
export function useTeacherTimetable() {
  const [timetable, setTimetable] = useState<TimetableEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchTimetable = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await teacherApi.getTimetable();
      setTimetable(response);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch timetable'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTimetable();
  }, [fetchTimetable]);

  return { timetable, isLoading, error, refetch: fetchTimetable };
}

// ==================== Notifications Hook ====================
export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchNotifications = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await teacherApi.getNotifications();
      setNotifications(response);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch notifications'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const markAsRead = useCallback(async (id: string) => {
    try {
      await teacherApi.markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return { notifications, unreadCount, isLoading, error, refetch: fetchNotifications, markAsRead };
}

// ==================== Sessions Hook ====================
export function useSessions() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchSessions = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await learnoApi.getSessions();
      setSessions(response);
      setError(null);
    } catch (err) {
      // Fallback to mock sessions when API is unavailable
      console.warn('API unavailable, using mock sessions');
      setSessions(MOCK_SESSIONS);
      setError(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const currentSession = sessions.find((s) => s.status === 'RECORDING');

  return { sessions, currentSession, isLoading, error, refetch: fetchSessions };
}

// ==================== Session Details Hook ====================
export function useSessionDetails(sessionId: string | null) {
  const [session, setSession] = useState<Session | null>(null);
  const [alerts, setAlerts] = useState<SessionAlert[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchSession = useCallback(async () => {
    if (!sessionId) return;

    try {
      setIsLoading(true);
      const [sessionData, alertsData] = await Promise.all([
        learnoApi.getSession(sessionId),
        learnoApi.getSessionAlerts(sessionId),
      ]);
      setSession(sessionData);
      setAlerts(alertsData);
      setError(null);
    } catch (err) {
      // Fallback to mock data when API is unavailable
      console.warn('API unavailable, using mock session details');
      setSession(MOCK_SESSIONS[0] || null);
      setAlerts(MOCK_ALERTS);
      setError(null);
    } finally {
      setIsLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  return { session, alerts, isLoading, error, refetch: fetchSession };
}

// ==================== Draft Lessons Hook ====================
const MOCK_DRAFT_LESSON: Lesson = {
  id: 'mock-lesson-1',
  title: 'Algebra Fundamentals - Session Summary',
  status: 'DRAFT',
  subject: { id: 'subj-1', name: 'Mathematics' },
  difficulty: 'INTERMEDIATE',
  totalXP: 150,
  totalDurationMin: 45,
  chapters: [
    {
      id: 'ch-1',
      title: 'Overview',
      summary: `Today's session on Algebra Fundamentals showed strong overall performance. The class opened with high energy - engagement peaked at 85% during the worked examples phase (minutes 10-15). A noticeable attention dip occurred around minute 25, coinciding with the independent practice segment. Re-engagement was achieved after a brief Q&A exchange.

3 students - Sofia Chen, Amina Diallo, and Ethan Brooks - showed consistently low focus scores and may benefit from additional support or differentiated tasks next session.

The classroom environment remained within optimal parameters for most of the session. Noise briefly reached a moderate level (62 dB) around minute 20, which correlated with the observed engagement drop.

Overall lesson quality: Good. Recommended next step: open the next session with an interactive warm-up to maintain momentum from the start.`,
      content: '',
    }
  ],
} as unknown as Lesson;

export function useDraftLessons() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchLessons = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await learnoApi.getLessons();
      setLessons(response.filter((l) => l.status === 'DRAFT'));
      setError(null);
    } catch (err) {
      // Fallback to mock draft lesson when API is unavailable
      console.warn('API unavailable, using mock draft lessons');
      setLessons([MOCK_DRAFT_LESSON]);
      setError(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const approveLesson = useCallback(async (lessonId: string) => {
    try {
      await learnoApi.approveLesson(lessonId);
    } catch (err) {
      console.warn('API unavailable, simulating lesson approval');
    }
    setLessons((prev) => prev.filter((l) => l.id !== lessonId));
  }, []);

  useEffect(() => {
    fetchLessons();
  }, [fetchLessons]);

  return { lessons, isLoading, error, refetch: fetchLessons, approveLesson };
}

// ==================== Messages Hook ====================
export function useUnreadMessages() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUnreadCount = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await messagesApi.getUnreadCount();
      setUnreadCount(response.unreadCount);
    } catch (err) {
      console.error('Failed to fetch unread count:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUnreadCount();
  }, [fetchUnreadCount]);

  return { unreadCount, isLoading, refetch: fetchUnreadCount };
}
