'use client';

import { FormEvent, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import type { Role } from '@/lib/api/types';
import { ApiError } from '@/lib/api';
import { getStoredUser } from '@/lib/auth/storage';

const roleOptions: Array<{ label: string; value: Role }> = [
  { label: 'Teacher', value: 'TEACHER' },
  { label: 'Guardian', value: 'GUARDIAN' },
  { label: 'Student', value: 'STUDENT' },
  { label: 'School Admin', value: 'SCHOOL_ADMIN' },
  { label: 'Super Admin', value: 'SUPER_ADMIN' },
];

const roleHomePath = (role: Role): string => {
  if (role === 'GUARDIAN') return '/guardian';
  if (role === 'STUDENT') return '/student';
  if (role === 'SCHOOL_ADMIN' || role === 'SUPER_ADMIN') return '/admin';
  return '/teacher';
};

export default function LoginPage() {
  const router = useRouter();
  const storedUser = useMemo(() => getStoredUser(), []);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('TEACHER');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await authApi.login({
        email: email.trim(),
        password,
        role,
      });

      router.replace(roleHomePath(response.user.role));
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to sign in right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800">Learno Sign In</h1>
          <p className="mt-1 text-sm text-slate-500">
            Use your backend credentials to access the dashboards.
          </p>
          {storedUser ? (
            <button
              type="button"
              className="mt-3 text-xs text-sky-600 hover:text-sky-700"
              onClick={() => router.replace(roleHomePath(storedUser.role))}
            >
              Continue as {storedUser.fullName} ({storedUser.role})
            </button>
          ) : null}
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-200"
              placeholder="teacher@school.com"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-200"
              placeholder="********"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Role</label>
            <select
              value={role}
              onChange={(event) => setRole(event.target.value as Role)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-200"
            >
              {roleOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {error ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-sky-500 px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
