'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Mail, ArrowRight, Sparkles, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';

function LoginContent() {
  const searchParams = useSearchParams();
  const errorParam = searchParams.get('error');

  const [email, setEmail] = useState('priya.sharma@gmail.com');
  const [loading, setLoading] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    errorParam === 'invalid_token'
      ? 'The sign-in link has expired or has already been used. Please request a new link.'
      : null
  );

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hostname === '0.0.0.0') {
      window.location.hostname = 'localhost';
    }
  }, []);

  const handleMagicLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/auth/magic-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setMagicLinkSent(true);
        if (data.previewUrl) {
          setPreviewUrl(data.previewUrl);
        }
      } else {
        setErrorMessage(data.error || 'Unable to send sign-in link. Please try again.');
      }
    } catch {
      setErrorMessage('Network connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInstantDemoLogin = async () => {
    setLoading(true);
    try {
      window.location.href = '/api/auth/google?email=priya.sharma@gmail.com&name=Priya%20Sharma';
    } catch {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-stone-50/80 dark:bg-[#181d19]/80 backdrop-blur-md p-8 sm:p-10 border border-stone-200/80 dark:border-stone-800/80 rounded-2xl shadow-xl shadow-stone-900/5">
        {/* Branding */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-sage-100 dark:bg-sage-950/60 text-sage-800 dark:text-sage-300 mb-4 border border-sage-200 dark:border-sage-800">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="text-[10px] tracking-[0.25em] uppercase text-stone-500 dark:text-stone-400 font-medium block">
            Customer Account
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-stone-900 dark:text-stone-50 mt-1 font-normal tracking-tight">
            Sign In to Your Account
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed font-sans">
            Enter your email to receive a secure, password-free login link to view your orders and rewards.
          </p>
        </div>

        {errorMessage && (
          <div className="p-3.5 bg-red-50/80 dark:bg-red-950/40 border border-red-200/80 dark:border-red-900/40 rounded-xl text-xs text-red-700 dark:text-red-300 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {magicLinkSent ? (
          <div className="space-y-6 text-center animate-fade-in">
            <div className="w-12 h-12 mx-auto rounded-full bg-sage-50 dark:bg-sage-950/40 border border-sage-200 dark:border-sage-800 flex items-center justify-center text-sage-700 dark:text-sage-400">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif text-xl text-stone-900 dark:text-stone-100">
                Sign-In Link Sent!
              </h3>
              <p className="text-xs text-stone-600 dark:text-stone-400 mt-2 font-sans">
                A one-click login link has been sent to <strong className="text-stone-900 dark:text-stone-200">{email}</strong>. It remains valid for 15 minutes.
              </p>
            </div>

            {previewUrl && (
              <div className="p-5 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-center space-y-3">
                <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 block uppercase tracking-wider">
                  ⚡ 1-Click Sign-In Link Ready
                </span>
                <a
                  href={previewUrl}
                  className="w-full py-3.5 px-6 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold tracking-wider uppercase inline-flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <span>Click Here to Sign In Now</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            )}

            <button
              onClick={() => setMagicLinkSent(false)}
              className="text-xs text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 underline transition-colors"
            >
              Use a different email address
            </button>
          </div>
        ) : (
          <form onSubmit={handleMagicLinkSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-[11px] font-medium uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400 dark:text-stone-500">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="w-full pl-10 pr-4 py-3 bg-white dark:bg-[#121613] border border-stone-300 dark:border-stone-700 rounded-xl text-sm text-stone-900 dark:text-stone-100 placeholder-stone-400 dark:placeholder-stone-500 focus:outline-none focus:ring-1 focus:ring-sage-600 focus:border-sage-600 transition-all font-sans"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:hover:bg-stone-200 dark:text-stone-900 text-stone-50 font-medium rounded-xl text-xs uppercase tracking-widest transition-all duration-200 flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
            >
              {loading ? (
                'Sending Link...'
              ) : (
                <>
                  Send Sign-In Link <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-stone-200 dark:border-stone-800" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-stone-50 dark:bg-[#181d19] px-3 text-stone-400 dark:text-stone-500 text-[10px] tracking-wider font-medium">
                  Or instant sign in
                </span>
              </div>
            </div>

            {/* Google / Quick 1-Click Access */}
            <button
              type="button"
              onClick={handleInstantDemoLogin}
              disabled={loading}
              className="w-full py-3 px-4 bg-white dark:bg-[#121613] hover:bg-stone-50 dark:hover:bg-stone-900/60 border border-stone-200 dark:border-stone-700 rounded-xl text-xs font-medium text-stone-800 dark:text-stone-200 transition-colors flex items-center justify-center gap-2.5 shadow-sm"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* Quick 1-Click Role Testing */}
            <div className="pt-2">
              <span className="text-[10px] font-semibold text-stone-500 uppercase tracking-wider block mb-2 text-center">
                Instant 1-Click Test Sign-In
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <a
                  href="/api/auth/google?email=admin@wondersgirl.com&name=Super%20Admin"
                  className="py-2 px-2 text-center text-[10px] font-semibold rounded-lg bg-stone-200/80 dark:bg-stone-800 text-stone-800 dark:text-stone-200 hover:bg-stone-300 dark:hover:bg-stone-700 transition-colors"
                >
                  Super Admin
                </a>
                <a
                  href="/api/auth/google?email=artisan.elise@provencesilk.com&name=Élise%20Laurent"
                  className="py-2 px-2 text-center text-[10px] font-semibold rounded-lg bg-stone-200/80 dark:bg-stone-800 text-stone-800 dark:text-stone-200 hover:bg-stone-300 dark:hover:bg-stone-700 transition-colors"
                >
                  Artisan Vendor
                </a>
                <a
                  href="/api/auth/google?email=care.raghav@wondersgirl.com&name=Raghav%20Menon"
                  className="py-2 px-2 text-center text-[10px] font-semibold rounded-lg bg-emerald-500/15 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-500/25 transition-colors border border-emerald-500/30"
                >
                  Support Agent
                </a>
                <a
                  href="/api/auth/google?email=priya.sharma@gmail.com&name=Priya%20Sharma"
                  className="py-2 px-2 text-center text-[10px] font-semibold rounded-lg bg-stone-200/80 dark:bg-stone-800 text-stone-800 dark:text-stone-200 hover:bg-stone-300 dark:hover:bg-stone-700 transition-colors"
                >
                  Customer
                </a>
              </div>
            </div>
          </form>
        )}

        {/* Wonders Circle Callout */}
        <div className="pt-4 border-t border-stone-200/80 dark:border-stone-800/80">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-sage-600 dark:text-sage-400 mt-0.5 shrink-0" />
            <p className="text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">
              Customers automatically earn Wonders Circle points on every order, unlocking exclusive discounts and rewards.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PatronLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[85vh] flex items-center justify-center text-sm font-serif">Loading Sign In...</div>}>
      <LoginContent />
    </Suspense>
  );
}
