'use client';

import React from 'react';
import { useTheme } from './ThemeProvider';
import { Sun, Moon } from 'lucide-react';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`relative inline-flex items-center justify-center p-2 rounded-full transition-colors border border-[var(--wg-border-subtle)] hover:bg-[var(--wg-bg-subtle)] text-[var(--wg-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--wg-accent-sage)] ${className}`}
      aria-label={`Switch to ${mounted && theme === 'dark' ? 'light' : 'dark'} theme`}
      title={`Switch to ${mounted && theme === 'dark' ? 'light' : 'dark'} theme`}
    >
      {!mounted || theme === 'light' ? (
        <Moon className="w-4 h-4 text-[var(--wg-accent-sage)]" />
      ) : (
        <Sun className="w-4 h-4 text-[var(--wg-accent-ochre)]" />
      )}
    </button>
  );
}
