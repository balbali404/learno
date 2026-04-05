// School Management API Service (Admin)
import { httpClient } from './client';
import type {
  Teacher,
  Class,
  Subject,
  Enrollment,
  TimetableEntry,
  DayOfWeek,
} from './types';

export const schoolApi = {
  // ==================== Co-Admins ====================
  createCoAdmin: async (data: { fullName: string; email: string }): Promise<{
    message: string;
    admin: { id: string; fullName: string; email: string; role: string; createdAt: string };
    generatedPassword: string;
  }> => {
    return httpClient.post('/school/co-admins', data);
  },

  // ==================== Teachers ====================
  createTeacher: async (data: { fullName: string; email: string }): Promise<{
    message: string;
    teacher: Teacher;
    generatedPassword: string;
  }> => {
    return httpClient.post('/school/teachers', data);
  },

  getTeachers: async (): Promise<{ teachers: Teacher[]; total: number }> => {
    return httpClient.get('/school/teachers');
  },

  deleteTeacher: async (id: string): Promise<{ message: string }> => {
    return httpClient.delete(`/school/teachers/${id}`);
  },

  // ==================== Enrollments ====================
  getPendingEnrollments: async (): Promise<{ enrollments: Enrollment[]; total: number }> => {
    return httpClient.get('/school/enrollments/pending');
  },

  handleEnrollment: async (data: {
    enrollmentId: string;
    action: 'APPROVED' | 'REJECTED';
    seatNumber?: number;
  }): Promise<{ message: string; enrollment?: Enrollment }> => {
    return httpClient.post('/school/enrollments/handle', data);
  },

  // ==================== Students ====================
  getStudents: async (): Promise<{
    students: Array<{
      id: string;
      fullName: string;
      email: string;
      role: string;
      dateOfBirth?: string;
      createdAt: string;
      enrollment: Array<{
        status: string;
        seatNumber?: number;
        class: Class;
      }>;
    }>;
    total: number;
  }> => {
    return httpClient.get('/school/students');
  },

  deleteStudent: async (id: string): Promise<{ message: string }> => {
    return httpClient.delete(`/school/students/${id}`);
  },

  // ==================== Classes ====================
  createClass: async (data: { name: string }): Promise<{
    message: string;
    class: Class;
  }> => {
    return httpClient.post('/school/classes', data);
  },

  getClasses: async (): Promise<{ classes: Class[]; total: number }> => {
    return httpClient.get('/school/classes');
  },

  deleteClass: async (id: string): Promise<{ message: string }> => {
    return httpClient.delete(`/school/classes/${id}`);
  },

  // ==================== Subjects ====================
  createSubject: async (data: { name: string }): Promise<{
    message: string;
    subject: Subject;
  }> => {
    return httpClient.post('/school/subjects', data);
  },

  getSubjects: async (): Promise<{ subjects: Subject[]; total: number }> => {
    return httpClient.get('/school/subjects');
  },

  deleteSubject: async (id: string): Promise<{ message: string }> => {
    return httpClient.delete(`/school/subjects/${id}`);
  },

  // ==================== Timetable ====================
  createTimetableEntry: async (data: {
    teacherId: string;
    classId: string;
    subjectId: string;
    day: DayOfWeek;
    startTime: string;
    endTime: string;
  }): Promise<{
    message: string;
    timetable: TimetableEntry;
  }> => {
    return httpClient.post('/school/timetable', data);
  },

  getTimetable: async (): Promise<{ timetable: TimetableEntry[]; total: number }> => {
    return httpClient.get('/school/timetable');
  },

  deleteTimetableEntry: async (id: string): Promise<{ message: string }> => {
    return httpClient.delete(`/school/timetable/${id}`);
  },
};
