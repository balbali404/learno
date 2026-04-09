'use client';

import { useEffect, type ReactNode } from 'react';
import { themes, type Condition } from '@/lib/themes';

interface ThemeProviderProps {
  condition: Condition;
  children: ReactNode;
}

export function ThemeProvider({ condition, children }: ThemeProviderProps) {
  useEffect(() => {
    const theme = themes[condition] ?? themes.default;
    const root = document.documentElement;

    for (const [key, value] of Object.entries(theme)) {
      root.style.setProperty(key, value);
    }
  }, [condition]);

  return <>{children}</>;
}
