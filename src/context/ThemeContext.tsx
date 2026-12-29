import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';

export type AppTheme = 'mixed' | 'dark';

export interface ChartTokens {
  grid: string;
  axisTick: { fontSize: number; fill: string };
  axisTickStrong: { fontSize: number; fill: string };
  tooltipStyle: {
    backgroundColor: string;
    borderColor: string;
    borderRadius: number;
    color: string;
    fontSize: number;
    boxShadow: string;
  };
  blue: string;
  blueSoft: string;
  teal: string;
  tealSoft: string;
  green: string;
  red: string;
  amber: string;
  barMuted: string;
  barSecondary: string;
  donutLow: string;
  donutMed: string;
  donutHigh: string;
}

interface ThemeContextValue {
  theme: AppTheme;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (next: AppTheme) => void;
  chart: ChartTokens;
}

const THEME_STORAGE_KEY = 'ev_analytics_theme_mode_v2';

const MIXED_CHART_TOKENS: ChartTokens = {
  grid: '#E6EAF0',
  axisTick: { fontSize: 11, fill: '#64748B' },
  axisTickStrong: { fontSize: 11, fill: '#334155' },
  tooltipStyle: {
    backgroundColor: '#0B1220',
    borderColor: '#1E293B',
    borderRadius: 10,
    color: '#F8FAFC',
    fontSize: 12,
    boxShadow: '0 16px 36px -14px rgba(15, 23, 42, 0.35)',
  },
  blue: '#2563EB',
  blueSoft: '#60A5FA',
  teal: '#0D9488',
  tealSoft: '#2DD4BF',
  green: '#059669',
  red: '#DC2626',
  amber: '#D97706',
  barMuted: '#CBD5E1',
  barSecondary: '#94A3B8',
  donutLow: '#0D9488',
  donutMed: '#2563EB',
  donutHigh: '#0F172A',
};

const DARK_CHART_TOKENS: ChartTokens = {
  grid: 'rgba(148, 163, 184, 0.12)',
  axisTick: { fontSize: 11, fill: '#94A3B8' },
  axisTickStrong: { fontSize: 11, fill: '#CBD5E1' },
  tooltipStyle: {
    backgroundColor: '#0A101D',
    borderColor: 'rgba(59, 130, 246, 0.32)',
    borderRadius: 10,
    color: '#F8FAFC',
    fontSize: 12,
    boxShadow: '0 20px 44px -16px rgba(0, 0, 0, 0.8)',
  },
  blue: '#3B82F6',
  blueSoft: '#60A5FA',
  teal: '#14B8A6',
  tealSoft: '#2DD4BF',
  green: '#34D399',
  red: '#F87171',
  amber: '#FBBF24',
  barMuted: '#1E2D45',
  barSecondary: '#2C4263',
  donutLow: '#14B8A6',
  donutMed: '#3B82F6',
  donutHigh: '#E2E8F0',
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<AppTheme>(() => {
    if (typeof window === 'undefined') return 'mixed';
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'mixed') return saved;
    } catch {
      // ignore storage errors
    }
    return 'mixed';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.style.colorScheme = theme === 'dark' ? 'dark' : 'light';
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      isDark: theme === 'dark',
      setTheme,
      toggleTheme: () => setTheme((prev) => (prev === 'mixed' ? 'dark' : 'mixed')),
      chart: theme === 'dark' ? DARK_CHART_TOKENS : MIXED_CHART_TOKENS,
    }),
    [theme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      theme: 'mixed',
      isDark: false,
      toggleTheme: () => undefined,
      setTheme: () => undefined,
      chart: MIXED_CHART_TOKENS,
    };
  }
  return ctx;
}
