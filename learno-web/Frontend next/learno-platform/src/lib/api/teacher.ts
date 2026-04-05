// Teacher API Service
import { httpClient } from './client';
import type {
  TeacherDashboardResponse,
  TeacherClass,
  Notification,
  NotificationPreferences,
  TimetableEntry,
  User,
  Enrollment,
} from './types';

export const teacherApi = {
  // Get teacher dashboard data
  getDashboard: async (): Promise<TeacherDashboardResponse> => {
    return httpClient.get('/teacher/dashboard');
  },

  // Get classes taught by the teacher
  getClasses: async (): Promise<TeacherClass[]> => {
    return httpClient.get('/teacher/classes');
  },

  // Get students in a specific class
  getClassStudents: async (classId: string): Promise<Enrollment[]> => {
    return httpClient.get(`/teacher/classes/${classId}/students`);
  },

  // Get all students from classes taught by the teacher
  getStudents: async (): Promise<Array<{
    id: string;
    student: {
      id: string;
      fullName: string;
      email: string;
      profile?: { avatarUrl?: string };
    };
    class: { id: string; name: string };
  }>> => {
    return httpClient.get('/teacher/students');
  },

  // Get teacher's timetable
  getTimetable: async (): Promise<TimetableEntry[]> => {
    return httpClient.get('/teacher/timetable');
  },

  // Get notifications
  getNotifications: async (): Promise<Notification[]> => {
    return httpClient.get('/teacher/notifications');
  },

  // Mark notification as read
  markNotificationRead: async (id: string): Promise<Notification> => {
    return httpClient.patch(`/teacher/notifications/${id}/read`);
  },

  // Get notification preferences
  getSettings: async (): Promise<NotificationPreferences> => {
    return httpClient.get('/teacher/settings');
  },

  // Update notification preferences
  updateSettings: async (data: Partial<Omit<NotificationPreferences, 'id' | 'userId'>>): Promise<NotificationPreferences> => {
    return httpClient.patch('/teacher/settings', data);
  },

  // Get teacher's profile
  getProfile: async (): Promise<User> => {
    return httpClient.get('/teacher/profile');
  },

  // Update teacher's profile
  updateProfile: async (data: {
    fullName?: string;
    avatarUrl?: string;
    phone?: string;
    bio?: string;
  }): Promise<User> => {
    return httpClient.patch('/teacher/profile', data);
  },

  // Create a student and enroll in a class
  createStudent: async (data: {
    fullName: string;
    email: string;
    dateOfBirth: string;
    classId: string;
  }): Promise<{
    message: string;
    student: User;
    enrollment: Enrollment;
    generatedPassword: string;
  }> => {
    return httpClient.post('/teacher/students', data);
  },
};
