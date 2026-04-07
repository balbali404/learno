'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, Loader2, Plus, UserRound } from 'lucide-react';
import { ApiError, guardianApi } from '@/lib/api';
import type { GuardianStudent } from '@/lib/api/types';
import { useStoredAuth } from '@/hooks/useStoredAuth';
import { useRealtimeDashboard } from '@/components/dashboard/shared/RealtimeDashboardProvider';
import { formatBadgeCount } from '@/lib/dashboard/format';

interface SchoolOption {
  id: string;
  name: string;
}

interface ClassOption {
  id: string;
  name: string;
}

const toAge = (isoDate?: string | null): number => {
  if (!isoDate) return 0;
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 0;

  const today = new Date();
  let age = today.getFullYear() - date.getFullYear();
  const month = today.getMonth() - date.getMonth();
  if (month < 0 || (month === 0 && today.getDate() < date.getDate())) {
    age -= 1;
  }
  return Math.max(age, 0);
};

export function MyChildren() {
  const { token } = useStoredAuth();
  const { guardianStats } = useRealtimeDashboard();

  const [students, setStudents] = useState<GuardianStudent[]>([]);
  const [schools, setSchools] = useState<SchoolOption[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [schoolId, setSchoolId] = useState('');
  const [classId, setClassId] = useState('');

  const loadStudents = async () => {
    const response = await guardianApi.getStudents();
    setStudents(response.students ?? []);
  };

  useEffect(() => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    const loadData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const [studentsResponse, schoolsResponse] = await Promise.all([
          guardianApi.getStudents(),
          guardianApi.getSchools(),
        ]);

        setStudents(studentsResponse.students ?? []);
        setSchools(schoolsResponse.schools ?? []);
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError('Failed to load guardian students.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadData().catch(() => null);
  }, [token]);

  useEffect(() => {
    if (!schoolId) {
      setClasses([]);
      setClassId('');
      return;
    }

    const loadClasses = async () => {
      try {
        const response = await guardianApi.getSchoolClasses(schoolId);
        setClasses(response.classes ?? []);
      } catch {
        setClasses([]);
      }
    };

    loadClasses().catch(() => null);
  }, [schoolId]);

  const onCreateStudent = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setGeneratedPassword(null);
    setIsSaving(true);

    try {
      const response = await guardianApi.createStudent({
        fullName,
        email,
        dateOfBirth,
        schoolId,
        classId,
      });

      setGeneratedPassword(response.generatedPassword ?? null);
      await loadStudents();

      setFullName('');
      setEmail('');
      setDateOfBirth('');
      setSchoolId('');
      setClassId('');
      setClasses([]);
      setShowForm(false);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Failed to create student.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  if (!token) {
    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-3xl font-semibold text-[#2C3E50]">My Children</h2>
          <p className="text-gray-600 mt-2">Sign in first to load your children and enrollment data.</p>
          <Link
            href="/login"
            className="mt-4 inline-flex rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-semibold text-[#2C3E50]">My Children</h2>
          <p className="text-gray-600 mt-1">Connected to `/guardian/students` and enrollment APIs.</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-lg border border-[#BFDBFE] bg-[#EBF4FF] px-3 py-1.5 text-xs font-semibold text-[#1D4ED8]">
              Total {formatBadgeCount(guardianStats.childCount, 999)}
            </span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-[#FEF3C7] bg-[#FFFBEB] px-3 py-1.5 text-xs font-semibold text-[#B45309]">
              Pending {formatBadgeCount(guardianStats.pendingEnrollments, 999)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((value) => !value)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-white hover:bg-[#1D4ED8]"
        >
          <Plus size={18} />
          {showForm ? 'Close Form' : 'Add Child'}
        </button>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {generatedPassword ? (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          Student created successfully. Generated password: <span className="font-semibold">{generatedPassword}</span>
        </div>
      ) : null}

      {showForm ? (
        <form onSubmit={onCreateStudent} className="rounded-xl border border-gray-100 bg-white p-5 space-y-4">
          <h3 className="text-lg font-semibold text-[#2C3E50]">Register a New Child</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Full Name</label>
              <input
                required
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Email</label>
              <input
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Date of Birth</label>
              <input
                required
                type="date"
                value={dateOfBirth}
                onChange={(event) => setDateOfBirth(event.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">School</label>
              <select
                required
                value={schoolId}
                onChange={(event) => setSchoolId(event.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
              >
                <option value="">Select school</option>
                {schools.map((school) => (
                  <option key={school.id} value={school.id}>
                    {school.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Class</label>
              <select
                required
                value={classId}
                onChange={(event) => setClassId(event.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                disabled={!schoolId}
              >
                <option value="">Select class</option>
                {classes.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
            Create Student
          </button>
        </form>
      ) : null}

      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          <div className="rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-500 flex items-center gap-2">
            <Loader2 size={16} className="animate-spin" />
            Loading children...
          </div>
        ) : null}

        {!isLoading && students.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">
            No children linked yet.
          </div>
        ) : null}

        {!isLoading
          ? students.map((student) => {
              const enrollmentStatus = student.enrollment?.status ?? 'PENDING';
              const className = student.enrollment?.class?.name ?? 'Unassigned';
              const seat = student.enrollment?.seatNumber ?? 0;

              return (
                <article
                  key={student.id}
                  className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex items-center gap-4">
                      <div className="h-14 w-14 rounded-full bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-center text-lg font-semibold">
                        {student.fullName.slice(0, 1).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-[#2C3E50]">{student.fullName}</h3>
                        <p className="text-sm text-gray-600">{student.email}</p>
                        <p className="text-xs text-gray-500 mt-1">Age {toAge(student.dateOfBirth)} years</p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
                        enrollmentStatus === 'APPROVED'
                          ? 'bg-green-50 text-green-700 border-green-100'
                          : enrollmentStatus === 'REJECTED'
                            ? 'bg-red-50 text-red-700 border-red-100'
                            : 'bg-amber-50 text-amber-700 border-amber-100'
                      }`}
                    >
                      {enrollmentStatus}
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="rounded-lg bg-gray-50 px-4 py-3">
                      <p className="text-xs text-gray-500">School</p>
                      <p className="text-sm font-medium text-gray-700 mt-1">
                        {student.school?.name ?? 'N/A'}
                      </p>
                    </div>
                    <div className="rounded-lg bg-gray-50 px-4 py-3">
                      <p className="text-xs text-gray-500">Class</p>
                      <p className="text-sm font-medium text-gray-700 mt-1">{className}</p>
                    </div>
                    <div className="rounded-lg bg-gray-50 px-4 py-3">
                      <p className="text-xs text-gray-500">Seat Number</p>
                      <p className="text-sm font-medium text-gray-700 mt-1">{seat}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-3 text-xs text-gray-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={13} />
                      DOB: {student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : 'N/A'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <UserRound size={13} />
                      Student ID: {student.id.slice(0, 8)}...
                    </span>
                  </div>
                </article>
              );
            })
          : null}
      </div>
    </div>
  );
}
