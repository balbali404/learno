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
    particlesOpacity: string;
    particlesCount: string;
    heroGradient: string;
    heroGlow: string;
    cardGradientA: string;
    cardGradientB: string;
    cardRadius: string;
    cardBorderWidth: string;
    cardShadow: string;
    cardNoiseOpacity: string;
    motionDuration: string;
    motionCurve: string;
    attentionRing: string;
    accentSoftOpacity: string;
    progressStripe: string;
    moodScale: string;
    focusGlow: string;
  }
> = {
  default: {
    fontFamily: 'Lexend, "Segoe UI", system-ui, sans-serif',
    dashboardFilter: 'none',
    fontScale: '1',
    particlesOpacity: '0.6',
    particlesCount: '35',
    heroGradient: 'linear-gradient(135deg, #3B82F6, #60A5FA)',
    heroGlow: 'rgba(59, 130, 246, 0.24)',
    cardGradientA: 'rgba(59, 130, 246, 0.10)',
    cardGradientB: 'rgba(30, 58, 138, 0.06)',
    cardRadius: '18px',
    cardBorderWidth: '1px',
    cardShadow: '0 12px 32px rgba(18, 38, 69, 0.08)',
    cardNoiseOpacity: '0.04',
    motionDuration: '320ms',
    motionCurve: 'cubic-bezier(0.22, 1, 0.36, 1)',
    attentionRing: 'rgba(59, 130, 246, 0.24)',
    accentSoftOpacity: '0.16',
    progressStripe: 'rgba(255, 255, 255, 0.32)',
    moodScale: '1.05',
    focusGlow: 'rgba(59, 130, 246, 0.18)',
  },
  adhd: {
    fontFamily: 'Lexend, "Segoe UI", system-ui, sans-serif',
    dashboardFilter: 'saturate(1.04) contrast(1.01)',
    fontScale: '1',
    particlesOpacity: '0.52',
    particlesCount: '26',
    heroGradient: 'linear-gradient(140deg, #22384C, #2C3E50)',
    heroGlow: 'rgba(230, 126, 34, 0.26)',
    cardGradientA: 'rgba(230, 126, 34, 0.13)',
    cardGradientB: 'rgba(44, 62, 80, 0.08)',
    cardRadius: '16px',
    cardBorderWidth: '1px',
    cardShadow: '0 10px 30px rgba(22, 40, 57, 0.08)',
    cardNoiseOpacity: '0.025',
    motionDuration: '180ms',
    motionCurve: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    attentionRing: 'rgba(230, 126, 34, 0.32)',
    accentSoftOpacity: '0.22',
    progressStripe: 'rgba(230, 126, 34, 0.28)',
    moodScale: '1.1',
    focusGlow: 'rgba(230, 126, 34, 0.2)',
  },
  asd: {
    fontFamily: 'Lexend, "Segoe UI", system-ui, sans-serif',
    dashboardFilter: 'hue-rotate(-10deg) saturate(0.84) contrast(1.01) brightness(1.01)',
    fontScale: '1',
    particlesOpacity: '0.3',
    particlesCount: '18',
    heroGradient: 'linear-gradient(145deg, #5E7668, #7A9E87)',
    heroGlow: 'rgba(122, 158, 135, 0.18)',
    cardGradientA: 'rgba(122, 158, 135, 0.11)',
    cardGradientB: 'rgba(196, 168, 130, 0.08)',
    cardRadius: '16px',
    cardBorderWidth: '1px',
    cardShadow: '0 8px 24px rgba(62, 78, 67, 0.08)',
    cardNoiseOpacity: '0.015',
    motionDuration: '460ms',
    motionCurve: 'cubic-bezier(0.25, 0.85, 0.35, 1)',
    attentionRing: 'rgba(122, 158, 135, 0.24)',
    accentSoftOpacity: '0.14',
    progressStripe: 'rgba(255, 255, 255, 0.24)',
    moodScale: '1.03',
    focusGlow: 'rgba(122, 158, 135, 0.15)',
  },
  dyslexia: {
    fontFamily: 'OpenDyslexic, Lexend, Inter, sans-serif',
    dashboardFilter: 'sepia(0.05) hue-rotate(8deg) saturate(0.9) brightness(1.01)',
    fontScale: '1.04',
    particlesOpacity: '0.4',
    particlesCount: '22',
    heroGradient: 'linear-gradient(140deg, #3D5A4A, #4F6F5D)',
    heroGlow: 'rgba(61, 90, 74, 0.19)',
    cardGradientA: 'rgba(173, 197, 158, 0.13)',
    cardGradientB: 'rgba(227, 210, 155, 0.12)',
    cardRadius: '14px',
    cardBorderWidth: '1px',
    cardShadow: '0 9px 26px rgba(61, 90, 74, 0.09)',
    cardNoiseOpacity: '0.03',
    motionDuration: '340ms',
    motionCurve: 'cubic-bezier(0.22, 0.9, 0.32, 1)',
    attentionRing: 'rgba(61, 90, 74, 0.24)',
    accentSoftOpacity: '0.18',
    progressStripe: 'rgba(255, 253, 208, 0.36)',
    moodScale: '1.06',
    focusGlow: 'rgba(61, 90, 74, 0.17)',
  },
  dyscalculia: {
    fontFamily: 'Lexend, Inter, system-ui, sans-serif',
    dashboardFilter: 'hue-rotate(-6deg) saturate(1.02) contrast(1.01)',
    fontScale: '1.02',
    particlesOpacity: '0.44',
    particlesCount: '24',
    heroGradient: 'linear-gradient(140deg, #D17842, #E8905A)',
    heroGlow: 'rgba(232, 144, 90, 0.22)',
    cardGradientA: 'rgba(232, 144, 90, 0.12)',
    cardGradientB: 'rgba(90, 174, 128, 0.08)',
    cardRadius: '20px',
    cardBorderWidth: '1px',
    cardShadow: '0 11px 28px rgba(171, 104, 61, 0.12)',
    cardNoiseOpacity: '0.025',
    motionDuration: '280ms',
    motionCurve: 'cubic-bezier(0.2, 0.9, 0.3, 1)',
    attentionRing: 'rgba(232, 144, 90, 0.28)',
    accentSoftOpacity: '0.2',
    progressStripe: 'rgba(255, 255, 255, 0.3)',
    moodScale: '1.07',
    focusGlow: 'rgba(232, 144, 90, 0.18)',
  },
  anxiety: {
    fontFamily: 'Lexend, "Segoe UI", system-ui, sans-serif',
    dashboardFilter: 'hue-rotate(12deg) saturate(0.86) brightness(1.02)',
    fontScale: '1',
    particlesOpacity: '0.28',
    particlesCount: '16',
    heroGradient: 'linear-gradient(145deg, #6A7FBF, #7B8FD4)',
    heroGlow: 'rgba(123, 143, 212, 0.16)',
    cardGradientA: 'rgba(123, 143, 212, 0.1)',
    cardGradientB: 'rgba(168, 180, 232, 0.08)',
    cardRadius: '22px',
    cardBorderWidth: '1px',
    cardShadow: '0 8px 24px rgba(70, 83, 128, 0.08)',
    cardNoiseOpacity: '0.015',
    motionDuration: '520ms',
    motionCurve: 'cubic-bezier(0.26, 0.85, 0.38, 1)',
    attentionRing: 'rgba(123, 143, 212, 0.2)',
    accentSoftOpacity: '0.12',
    progressStripe: 'rgba(255, 255, 255, 0.22)',
    moodScale: '1.02',
    focusGlow: 'rgba(123, 143, 212, 0.13)',
  },
  depression: {
    fontFamily: 'Lexend, "Segoe UI", system-ui, sans-serif',
    dashboardFilter: 'hue-rotate(16deg) saturate(0.84) brightness(1.03)',
    fontScale: '1',
    particlesOpacity: '0.34',
    particlesCount: '20',
    heroGradient: 'linear-gradient(145deg, #9D7F55, #C89B62)',
    heroGlow: 'rgba(232, 184, 109, 0.2)',
    cardGradientA: 'rgba(232, 184, 109, 0.12)',
    cardGradientB: 'rgba(244, 164, 96, 0.09)',
    cardRadius: '20px',
    cardBorderWidth: '1px',
    cardShadow: '0 10px 26px rgba(112, 85, 47, 0.11)',
    cardNoiseOpacity: '0.02',
    motionDuration: '380ms',
    motionCurve: 'cubic-bezier(0.24, 0.9, 0.32, 1)',
    attentionRing: 'rgba(232, 184, 109, 0.22)',
    accentSoftOpacity: '0.16',
    progressStripe: 'rgba(255, 248, 236, 0.3)',
    moodScale: '1.04',
    focusGlow: 'rgba(232, 184, 109, 0.15)',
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
  root.style.setProperty('--student-particles-opacity', ui.particlesOpacity);
  root.style.setProperty('--student-particles-count', ui.particlesCount);
  root.style.setProperty('--student-hero-gradient', ui.heroGradient);
  root.style.setProperty('--student-hero-glow', ui.heroGlow);
  root.style.setProperty('--student-card-gradient-a', ui.cardGradientA);
  root.style.setProperty('--student-card-gradient-b', ui.cardGradientB);
  root.style.setProperty('--student-card-radius', ui.cardRadius);
  root.style.setProperty('--student-card-border-width', ui.cardBorderWidth);
  root.style.setProperty('--student-card-shadow', ui.cardShadow);
  root.style.setProperty('--student-card-noise-opacity', ui.cardNoiseOpacity);
  root.style.setProperty('--student-motion-duration', ui.motionDuration);
  root.style.setProperty('--student-motion-curve', ui.motionCurve);
  root.style.setProperty('--student-attention-ring', ui.attentionRing);
  root.style.setProperty('--student-accent-soft-opacity', ui.accentSoftOpacity);
  root.style.setProperty('--student-progress-stripe', ui.progressStripe);
  root.style.setProperty('--student-mood-scale', ui.moodScale);
  root.style.setProperty('--student-focus-glow', ui.focusGlow);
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
