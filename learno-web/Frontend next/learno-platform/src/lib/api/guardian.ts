// Guardian API Service
import { httpClient } from './client';
import type {
  School,
  Class,
  GuardianStudent,
  StudentProgress,
} from './types';

export const guardianApi = {
  // Get list of available schools
  getSchools: async (): Promise<{ schools: School[]; total: number }> => {
    return httpClient.get('/guardian/schools');
  },

  // Get classes for a specific school
  getSchoolClasses: async (schoolId: string): Promise<{
    school: School;
    classes: Class[];
    total: number;
  }> => {
    return httpClient.get(`/guardian/schools/${schoolId}/classes`);
  },

  // Create a student account and request enrollment
  createStudent: async (data: {
    fullName: string;
    email: string;
    dateOfBirth: string;
    schoolId: string;
    classId: string;
  }): Promise<{
    message: string;
    student: {
      id: string;
      fullName: string;
      email: string;
      dateOfBirth: string;
    };
    enrollment: {
      id: string;
      classId: string;
      className: string;
      schoolId: string;
      schoolName: string;
      status: 'PENDING';
    };
    generatedPassword: string;
  }> => {
    return httpClient.post('/guardian/students', data);
  },

  // Get all students linked to this guardian
  getStudents: async (): Promise<{ students: GuardianStudent[]; total: number }> => {
    return httpClient.get('/guardian/students');
  },

  // Get detailed information about a specific student
  getStudent: async (studentId: string): Promise<{ student: GuardianStudent }> => {
    return httpClient.get(`/guardian/students/${studentId}`);
  },

  // Get a student's learning progress
  getStudentProgress: async (studentId: string): Promise<StudentProgress> => {
    return httpClient.get(`/guardian/students/${studentId}/progress`);
  },
};
