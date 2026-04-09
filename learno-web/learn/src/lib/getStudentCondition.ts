import { API_BASE_URL } from '@/lib/config';
import type { Condition } from '@/lib/themes';

const normalizeCondition = (raw: string | null | undefined): Condition => {
  if (!raw) {
    return 'default';
  }

  const value = raw.trim().toLowerCase();
  if (value === 'autism') {
    return 'asd';
  }

  if (
    value === 'adhd' ||
    value === 'asd' ||
    value === 'dyslexia' ||
    value === 'dyscalculia' ||
    value === 'anxiety' ||
    value === 'depression' ||
    value === 'default'
  ) {
    return value;
  }

  return 'default';
};

export async function getStudentCondition(userId?: string): Promise<Condition> {
  if (!userId) {
    return 'default';
  }

  try {
    const response = await fetch(`${API_BASE_URL}/student/profile?userId=${encodeURIComponent(userId)}`, {
      method: 'GET',
      cache: 'no-store',
    });

    if (!response.ok) {
      return 'default';
    }

    const data = (await response.json()) as { profile?: { condition?: string | null } | null; condition?: string | null };

    return normalizeCondition(data.profile?.condition ?? data.condition);
  } catch {
    return 'default';
  }
}
