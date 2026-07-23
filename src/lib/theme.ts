import { AccentColor, ThemeMode } from '../types';

export const ACCENT_COLORS: Record<AccentColor, { name: string; primary: string; bg: string; border: string; text: string; gradient: string }> = {
  blue: {
    name: 'Ocean Blue',
    primary: '#2563eb',
    bg: 'bg-blue-50 dark:bg-blue-950/30',
    border: 'border-blue-200 dark:border-blue-800/50',
    text: 'text-blue-600 dark:text-blue-400',
    gradient: 'from-blue-600 to-indigo-600',
  },
  purple: {
    name: 'Royal Purple',
    primary: '#9333ea',
    bg: 'bg-purple-50 dark:bg-purple-950/30',
    border: 'border-purple-200 dark:border-purple-800/50',
    text: 'text-purple-600 dark:text-purple-400',
    gradient: 'from-purple-600 to-pink-600',
  },
  emerald: {
    name: 'Emerald Green',
    primary: '#059669',
    bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    border: 'border-emerald-200 dark:border-emerald-800/50',
    text: 'text-emerald-600 dark:text-emerald-400',
    gradient: 'from-emerald-600 to-teal-600',
  },
  amber: {
    name: 'Amber Gold',
    primary: '#d97706',
    bg: 'bg-amber-50 dark:bg-amber-950/30',
    border: 'border-amber-200 dark:border-amber-800/50',
    text: 'text-amber-600 dark:text-amber-400',
    gradient: 'from-amber-500 to-orange-600',
  },
  rose: {
    name: 'Rose Velvet',
    primary: '#e11d48',
    bg: 'bg-rose-50 dark:bg-rose-950/30',
    border: 'border-rose-200 dark:border-rose-800/50',
    text: 'text-rose-600 dark:text-rose-400',
    gradient: 'from-rose-600 to-red-600',
  },
  cyan: {
    name: 'Cyber Cyan',
    primary: '#0891b2',
    bg: 'bg-cyan-50 dark:bg-cyan-950/30',
    border: 'border-cyan-200 dark:border-cyan-800/50',
    text: 'text-cyan-600 dark:text-cyan-400',
    gradient: 'from-cyan-500 to-blue-600',
  },
};

export function applyTheme(mode: ThemeMode, accent: AccentColor) {
  const root = document.documentElement;
  
  // Clean classes
  root.classList.remove('dark', 'amoled');
  
  if (mode === 'dark') {
    root.classList.add('dark');
  } else if (mode === 'amoled') {
    root.classList.add('dark', 'amoled');
  } else if (mode === 'dynamic') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (prefersDark) {
      root.classList.add('dark');
    }
  }

  // Set CSS variable for primary accent color
  const colorData = ACCENT_COLORS[accent] || ACCENT_COLORS.blue;
  root.style.setProperty('--color-primary', colorData.primary);
}
