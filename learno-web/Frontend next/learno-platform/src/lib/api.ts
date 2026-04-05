// Re-export all API services from the new modular API structure
// This maintains backwards compatibility with existing imports

export * from './api/index';

// Legacy Api object for backwards compatibility with old code
// that might still use `import { Api } from '@/lib/api'`
import { authApi, teacherApi, schoolApi, studentApi, guardianApi } from './api/index';

export const Api = {
  // Auth
  login: authApi.login,
  register: authApi.register,
  logout: authApi.logout,

  // Teacher
  getTeacherDashboard: teacherApi.getDashboard,
  getTeacherClasses: teacherApi.getClasses,
  getTeacherTimetable: teacherApi.getTimetable,
  getTeacherNotifications: teacherApi.getNotifications,

  // Admin/School
  getAdminStats: async () => {
    const [teachers, students, classes, enrollments] = await Promise.all([
      schoolApi.getTeachers(),
      schoolApi.getStudents(),
      schoolApi.getClasses(),
      schoolApi.getPendingEnrollments(),
    ]);
    return {
      totalTeachers: teachers.total,
      totalStudents: students.total,
      activeClasses: classes.total,
      pendingEnrollments: enrollments.total,
    };
  },
  getTeachers: schoolApi.getTeachers,
  getStudents: schoolApi.getStudents,
  getClasses: schoolApi.getClasses,

  // Student
  getStudentProgress: studentApi.getProgress,
  getStudentDashboard: studentApi.getDashboard,
  getStudentXP: studentApi.getXP,
  getLessons: studentApi.getLessons,

  // Guardian
  getGuardianAlerts: async () => {
    // Transform to old alert format for backwards compatibility
    const { students } = await guardianApi.getStudents();
    // Return empty alerts for now as the old API format doesn't match
    return [];
  },
  getGuardianStudents: guardianApi.getStudents,
};
