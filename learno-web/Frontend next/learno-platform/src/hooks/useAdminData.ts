"use client";

import { useState, useEffect, useCallback } from 'react';
import { schoolApi } from '@/lib/api';
import type { Teacher, Class, Subject, Enrollment, TimetableEntry } from '@/lib/api';

// ==================== Admin Dashboard Stats Hook ====================
export interface AdminStats {
  totalStudents: number;
  totalTeachers: number;
  activeClasses: number;
  pendingEnrollments: number;
}

export function useAdminStats() {
  const [stats, setStats] = useState<AdminStats>({
    totalStudents: 0,
    totalTeachers: 0,
    activeClasses: 0,
    pendingEnrollments: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      setIsLoading(true);
      const [teachersData, studentsData, classesData, enrollmentsData] = await Promise.all([
        schoolApi.getTeachers(),
        schoolApi.getStudents(),
        schoolApi.getClasses(),
        schoolApi.getPendingEnrollments(),
      ]);

      setStats({
        totalTeachers: teachersData.total,
        totalStudents: studentsData.total,
        activeClasses: classesData.total,
        pendingEnrollments: enrollmentsData.total,
      });
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch stats'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, isLoading, error, refetch: fetchStats };
}

// ==================== Teachers Hook ====================
export function useTeachers() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchTeachers = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await schoolApi.getTeachers();
      setTeachers(response.teachers);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch teachers'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createTeacher = useCallback(async (data: { fullName: string; email: string }) => {
    const response = await schoolApi.createTeacher(data);
    setTeachers((prev) => [...prev, response.teacher]);
    return response;
  }, []);

  const deleteTeacher = useCallback(async (id: string) => {
    await schoolApi.deleteTeacher(id);
    setTeachers((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    fetchTeachers();
  }, [fetchTeachers]);

  return { teachers, isLoading, error, refetch: fetchTeachers, createTeacher, deleteTeacher };
}

// ==================== Students Hook ====================
export function useStudents() {
  const [students, setStudents] = useState<Array<{
    id: string;
    fullName: string;
    email: string;
    role: string;
    dateOfBirth?: string;
    createdAt: string;
    enrollment: Array<{ status: string; seatNumber?: number; class: Class }>;
  }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchStudents = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await schoolApi.getStudents();
      setStudents(response.students);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch students'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteStudent = useCallback(async (id: string) => {
    await schoolApi.deleteStudent(id);
    setStudents((prev) => prev.filter((s) => s.id !== id));
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  return { students, isLoading, error, refetch: fetchStudents, deleteStudent };
}

// ==================== Classes Hook ====================
export function useClasses() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchClasses = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await schoolApi.getClasses();
      setClasses(response.classes);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch classes'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createClass = useCallback(async (name: string) => {
    const response = await schoolApi.createClass({ name });
    setClasses((prev) => [...prev, response.class]);
    return response;
  }, []);

  const deleteClass = useCallback(async (id: string) => {
    await schoolApi.deleteClass(id);
    setClasses((prev) => prev.filter((c) => c.id !== id));
  }, []);

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  return { classes, isLoading, error, refetch: fetchClasses, createClass, deleteClass };
}

// ==================== Subjects Hook ====================
export function useSubjects() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchSubjects = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await schoolApi.getSubjects();
      setSubjects(response.subjects);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch subjects'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createSubject = useCallback(async (name: string) => {
    const response = await schoolApi.createSubject({ name });
    setSubjects((prev) => [...prev, response.subject]);
    return response;
  }, []);

  const deleteSubject = useCallback(async (id: string) => {
    await schoolApi.deleteSubject(id);
    setSubjects((prev) => prev.filter((s) => s.id !== id));
  }, []);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  return { subjects, isLoading, error, refetch: fetchSubjects, createSubject, deleteSubject };
}

// ==================== Pending Enrollments Hook ====================
export function usePendingEnrollments() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchEnrollments = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await schoolApi.getPendingEnrollments();
      setEnrollments(response.enrollments);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch enrollments'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleEnrollment = useCallback(async (
    enrollmentId: string,
    action: 'APPROVED' | 'REJECTED',
    seatNumber?: number
  ) => {
    await schoolApi.handleEnrollment({ enrollmentId, action, seatNumber });
    setEnrollments((prev) => prev.filter((e) => e.id !== enrollmentId));
  }, []);

  useEffect(() => {
    fetchEnrollments();
  }, [fetchEnrollments]);

  return { enrollments, isLoading, error, refetch: fetchEnrollments, handleEnrollment };
}

// ==================== Timetable Hook ====================
export function useTimetable() {
  const [timetable, setTimetable] = useState<TimetableEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchTimetable = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await schoolApi.getTimetable();
      setTimetable(response.timetable);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch timetable'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteTimetableEntry = useCallback(async (id: string) => {
    await schoolApi.deleteTimetableEntry(id);
    setTimetable((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    fetchTimetable();
  }, [fetchTimetable]);

  return { timetable, isLoading, error, refetch: fetchTimetable, deleteTimetableEntry };
}
