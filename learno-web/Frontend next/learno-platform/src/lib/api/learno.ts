// Learno AI Sessions API Service
import { httpClient } from './client';
import type {
  Session,
  SessionAlert,
  Lesson,
  StartSessionRequest,
} from './types';

export const learnoApi = {
  // Start a recording session
  startSession: async (data: StartSessionRequest): Promise<{
    success: boolean;
    session: Session;
  }> => {
    return httpClient.post('/learno/sessions/start', data);
  },

  // Stop a recording session
  stopSession: async (sessionId: string, reason?: string): Promise<{
    success: boolean;
    sessionId: string;
    status: string;
  }> => {
    return httpClient.post('/learno/sessions/stop', { sessionId, reason });
  },

  // Get teacher's sessions
  getSessions: async (): Promise<Session[]> => {
    return httpClient.get('/learno/sessions');
  },

  // Get session details
  getSession: async (sessionId: string): Promise<Session> => {
    return httpClient.get(`/learno/sessions/${sessionId}`);
  },

  // Get session alerts
  getSessionAlerts: async (sessionId: string): Promise<SessionAlert[]> => {
    return httpClient.get(`/learno/sessions/${sessionId}/alerts`);
  },

  // Get all lessons for the current teacher
  getLessons: async (): Promise<Lesson[]> => {
    return httpClient.get('/learno/lessons');
  },

  // Approve an AI-generated lesson
  approveLesson: async (lessonId: string): Promise<{
    success: boolean;
    message: string;
    lesson: Lesson;
  }> => {
    return httpClient.post(`/learno/lessons/${lessonId}/approve`);
  },

  // Get lesson PDF URL
  getLessonPdfUrl: (lessonId: string): string => {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
    return `${baseUrl}/learno/lessons/${lessonId}/pdf`;
  },
};
