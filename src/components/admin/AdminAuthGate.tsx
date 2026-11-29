'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Lock, RefreshCw } from 'lucide-react';

interface AdminAuthGateProps {
  children: (user: { id: string; email: string; name: string; role: string }) => React.ReactNode;
}

export function AdminAuthGate({ children }: AdminAuthGateProps) {
  const [currentUser, setCurrentUser] = useState<{
    id: string;
    email: string;
    name: string;
    role: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      if (data.authenticated && data.user) {
        setCurrentUser(data.user);
      } else {
        setCurrentUser(null);
      }
    } catch {
      setCurrentUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const signInAdmin = async () => {
    setLoading(true);
    try {
      await fetch('/api/auth/demo-switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'super_admin' }),
      });
      await loadUser();
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-[var(--wg-text-secondary)]">
          <RefreshCw className="w-5 h-5 animate-spin text-[var(--wg-accent-sage)]" />
          <span>Validating Super Admin Privileges...</span>
        </div>
      </div>
    );
  }

  if (!currentUser || currentUser.role !== 'super_admin') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20">
        <div className="p-8 sm:p-12 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-xl text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 mx-auto flex items-center justify-center">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-[var(--wg-text-primary)] font-normal">
            Super Admin Access Required
          </h1>
          <p className="text-sm text-[var(--wg-text-secondary)] max-w-xl mx-auto leading-relaxed">
            Store administration, product moderation, vendor payouts, user roles, and audit logs are strictly restricted to Super Admins.
          </p>
          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={signInAdmin}
              className="px-6 py-3 rounded-full bg-[var(--wg-text-primary)] text-[var(--wg-bg-page)] text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition-all shadow-sm"
            >
              Sign In as Super Admin (admin@wondersgirl.com)
            </button>
            <Link
              href="/"
              className="px-6 py-3 rounded-full bg-[var(--wg-bg-subtle)] text-[var(--wg-text-primary)] text-xs font-semibold uppercase tracking-wider hover:bg-[var(--wg-border-subtle)] transition-all"
            >
              Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children(currentUser)}</>;
}
