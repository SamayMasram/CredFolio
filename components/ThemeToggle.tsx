'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

type ThemeMode = 'light' | 'dark';

export function ThemeToggle() {
  const [mode, setMode] = useState<ThemeMode>('light');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const attr = document.documentElement.dataset.mode;
    if (attr === 'dark' || attr === 'light') {
      setMode(attr);
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setMode(prefersDark ? 'dark' : 'light');
    }
    setMounted(true);
  }, []);

  const toggleMode = () => {
    const next: ThemeMode = mode === 'dark' ? 'light' : 'dark';
    setMode(next);
    document.documentElement.dataset.mode = next;
    try {
      localStorage.setItem('credfolio_theme', next);
    } catch {}
  };

  const label = mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      onClick={toggleMode}
      aria-label={mounted ? label : 'Toggle color mode'}
      title={mounted ? label : 'Toggle color mode'}
      className="p-2 rounded-control border border-rule bg-paper hover:bg-well text-ink-2 hover:text-ink transition-colors shrink-0"
    >
      {mounted && mode === 'dark' ? (
        <Sun className="w-4 h-4" aria-hidden="true" />
      ) : (
        <Moon className="w-4 h-4" aria-hidden="true" />
      )}
    </button>
  );
}
