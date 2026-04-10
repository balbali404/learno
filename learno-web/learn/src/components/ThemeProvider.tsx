'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useStoredAuth } from '@/hooks/useStoredAuth';
import { getStudentCondition } from '@/lib/getStudentCondition';
import { themes, type Condition } from '@/lib/themes';

interface ThemeProviderProps {
  condition?: Condition;
  children: ReactNode;
}

const hexToRgb = (value: string): string => {
  const normalized = value.trim();
  const hex = normalized.startsWith('#') ? normalized.slice(1) : normalized;

  if (hex.length !== 6) {
    return '111 168 220';
  }

  const r = Number.parseInt(hex.slice(0, 2), 16);
  const g = Number.parseInt(hex.slice(2, 4), 16);
  const b = Number.parseInt(hex.slice(4, 6), 16);

  if ([r, g, b].some((channel) => Number.isNaN(channel))) {
    return '111 168 220';
  }

  return `${r} ${g} ${b}`;
};

const conditionUiSettings: Record<
  Condition,
  {
    fontFamily: string;
    dashboardFilter: string;
    fontScale: string;
  }
> = {
  default: {
    fontFamily: 'Lexend, "Segoe UI", system-ui, sans-serif',
    dashboardFilter: 'none',
    fontScale: '1',
  },
  adhd: {
    fontFamily: 'Lexend, "Segoe UI", system-ui, sans-serif',
    dashboardFilter: 'saturate(1.08) contrast(1.02)',
    fontScale: '1',
  },
  asd: {
    fontFamily: 'Lexend, "Segoe UI", system-ui, sans-serif',
    dashboardFilter: 'hue-rotate(-14deg) saturate(0.88) contrast(1.03)',
    fontScale: '1',
  },
  dyslexia: {
    fontFamily: 'OpenDyslexic, Lexend, Inter, sans-serif',
    dashboardFilter: 'sepia(0.08) hue-rotate(10deg) saturate(0.94) brightness(1.02)',
    fontScale: '1.04',
  },
  dyscalculia: {
    fontFamily: 'Lexend, Inter, system-ui, sans-serif',
    dashboardFilter: 'hue-rotate(-8deg) saturate(1.06) contrast(1.01)',
    fontScale: '1.02',
  },
  anxiety: {
    fontFamily: 'Lexend, "Segoe UI", system-ui, sans-serif',
    dashboardFilter: 'hue-rotate(18deg) saturate(0.9) brightness(1.03)',
    fontScale: '1',
  },
  depression: {
    fontFamily: 'Lexend, "Segoe UI", system-ui, sans-serif',
    dashboardFilter: 'hue-rotate(24deg) saturate(0.84) brightness(1.03)',
    fontScale: '1',
  },
};

const applyConditionTheme = (condition: Condition) => {
  const theme = themes[condition] ?? themes.default;
  const root = document.documentElement;

  for (const [key, value] of Object.entries(theme)) {
    root.style.setProperty(key, value);
  }

  root.style.setProperty('--background', theme['--color-bg']);
  root.style.setProperty('--card', theme['--color-surface']);
  root.style.setProperty('--popover', theme['--color-surface']);
  root.style.setProperty('--primary', theme['--color-primary']);
  root.style.setProperty('--accent', theme['--color-accent']);
  root.style.setProperty('--foreground', theme['--color-text']);
  root.style.setProperty('--muted-foreground', theme['--color-text-muted']);
  root.style.setProperty('--border', theme['--color-border']);

  root.style.setProperty('--student-primary-rgb', hexToRgb(theme['--color-primary']));
  root.style.setProperty('--student-accent-rgb', hexToRgb(theme['--color-accent']));

  const ui = conditionUiSettings[condition] ?? conditionUiSettings.default;
  root.style.setProperty('--student-font-family', ui.fontFamily);
  root.style.setProperty('--student-dashboard-filter', ui.dashboardFilter);
  root.style.setProperty('--student-font-scale', ui.fontScale);
  root.setAttribute('data-student-condition', condition);
};

export function ThemeProvider({ condition = 'default', children }: ThemeProviderProps) {
  const { token } = useStoredAuth();
  const [resolvedCondition, setResolvedCondition] = useState<Condition>(condition);

  useEffect(() => {
    setResolvedCondition(condition);
  }, [condition]);

  useEffect(() => {
    let isMounted = true;

    if (!token) {
      setResolvedCondition(condition);
      return () => {
        isMounted = false;
      };
    }

    getStudentCondition(token)
      .then((nextCondition) => {
        if (isMounted) {
          setResolvedCondition(nextCondition);
        }
      })
      .catch(() => {
        if (isMounted) {
          setResolvedCondition(condition);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [condition, token]);

  useEffect(() => {
    applyConditionTheme(resolvedCondition);
  }, [resolvedCondition]);

  useEffect(() => {
    return () => {
      document.documentElement.removeAttribute('data-student-condition');
    };
  }, []);

  return <>{children}</>;
}
