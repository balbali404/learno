"use client";

import { useState, useEffect, useCallback } from 'react';
import { guardianApi } from '@/lib/api';
import type { School, Class, GuardianStudent, StudentProgress } from '@/lib/api';

// ==================== Guardian Students Hook ====================
export function useGuardianStudents() {
  const [students, setStudents] = useState<GuardianStudent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchStudents = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await guardianApi.getStudents();
      setStudents(response.students);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch students'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  return { students, isLoading, error, refetch: fetchStudents };
}

// ==================== Guardian Student Details Hook ====================
export function useGuardianStudentDetails(studentId: string | null) {
  const [student, setStudent] = useState<GuardianStudent | null>(null);
  const [progress, setProgress] = useState<StudentProgress | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchStudentDetails = useCallback(async () => {
    if (!studentId) return;

    try {
      setIsLoading(true);
      const [studentData, progressData] = await Promise.all([
        guardianApi.getStudent(studentId),
        guardianApi.getStudentProgress(studentId),
      ]);
      setStudent(studentData.student);
      setProgress(progressData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch student details'));
    } finally {
      setIsLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    fetchStudentDetails();
  }, [fetchStudentDetails]);

  return { student, progress, isLoading, error, refetch: fetchStudentDetails };
}

// ==================== Schools Hook ====================
export function useSchools() {
  const [schools, setSchools] = useState<School[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchSchools = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await guardianApi.getSchools();
      setSchools(response.schools);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch schools'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSchools();
  }, [fetchSchools]);

  return { schools, isLoading, error, refetch: fetchSchools };
}

// ==================== School Classes Hook ====================
export function useSchoolClasses(schoolId: string | null) {
  const [school, setSchool] = useState<School | null>(null);
  const [classes, setClasses] = useState<Class[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchClasses = useCallback(async () => {
    if (!schoolId) {
      setClasses([]);
      return;
    }

    try {
      setIsLoading(true);
      const response = await guardianApi.getSchoolClasses(schoolId);
      setSchool(response.school);
      setClasses(response.classes);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch classes'));
    } finally {
      setIsLoading(false);
    }
  }, [schoolId]);

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  return { school, classes, isLoading, error, refetch: fetchClasses };
}

// ==================== Register Student Hook ====================
export function useRegisterStudent() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const registerStudent = useCallback(async (data: {
    fullName: string;
    email: string;
    dateOfBirth: string;
    schoolId: string;
    classId: string;
  }) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await guardianApi.createStudent(data);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to register student');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { registerStudent, isLoading, error };
}
