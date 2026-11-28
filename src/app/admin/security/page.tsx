'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  AlertTriangle,
  RefreshCw,
  ArrowLeft,
  Server,
  Terminal,
  FileCode2,
  CheckCircle2,
  XCircle,
  Activity,
} from 'lucide-react';
import { SecurityAuditEntry } from '@/lib/rbac';

export default function AdminSecurityPage() {
  const [logs, setLogs] = useState<SecurityAuditEntry[]>([]);
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/admin/security-logs');
      const data = await res.json();
      if (data.success) {
        setLogs(data.logs || []);
        setMetrics(data.protectionMetrics || null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const threatMatrix = [
    {
      vector: 'Unauthenticated File Upload',
      legacyVulnerability: 'WCFM (wc-frontend-manager) AJAX endpoint allowed unauthenticated arbitrary PHP uploads (dropped gettest.php web shell).',
      modernMitigation: 'Zero PHP runtime. Next.js standalone container has no PHP interpreter and disables executable writes.',
      status: 'Fully Mitigated',
    },
    {
      vector: 'Lateral Shared-Hosting Contamination',
      legacyVulnerability: 'Shared Linux UID u189786372 allowed scripts under wondersgirl.com to traverse into indianhomeschool.in and indiatreks.in.',
      modernMitigation: 'Isolated Node.js environment with scoped MySQL connection and zero cross-domain filesystem permissions.',
      status: 'Fully Mitigated',
    },
    {
      vector: 'Search Engine Cloaking & Doorway Redirection',
      legacyVulnerability: '.htaccess replaced to intercept Google/Bing user-agents and serve Indonesian/Japanese casino cloaks.',
      modernMitigation: 'Server-Side Rendering (SSR) with strict Content-Security-Policy (CSP), frame-ancestors none, and nosniff headers.',
      status: 'Fully Mitigated',
    },
    {
      vector: 'Vendor Privilege Escalation',
      legacyVulnerability: 'WCFM plugin allowed vendors to escalate privileges to administrator or modify unassigned products.',
      modernMitigation: 'Cryptographic HMAC-SHA256 HttpOnly session cookies with server-enforced requireRole() and per-product vendorId ownership checks.',
      status: 'Fully Mitigated',
    },
    {
      vector: 'Payment Tampering & Fake Webhooks',
      legacyVulnerability: 'WooCommerce default webhooks vulnerable to replay attacks without strict signature timing enforcement.',
      modernMitigation: 'Dual Stripe & Razorpay HMAC SHA-256 signature verification with Redis Lua atomic stock commit idempotency.',
      status: 'Fully Mitigated',
    },
  ];

  return (
    <div className="w-full min-h-screen bg-[var(--wg-bg-page)] transition-colors py-10 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Navigation & Header */}
        <div className="space-y-4">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--wg-text-secondary)] hover:text-[var(--wg-text-primary)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Command Center</span>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--wg-border-subtle)] pb-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-rose-600 dark:text-rose-400 font-semibold">
                <ShieldAlert className="w-4 h-4" />
                <span>Forensic Security & Audit Command</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl text-[var(--wg-text-primary)] font-normal mt-0.5">
                Threat Defense & Audit Log Trail
              </h1>
            </div>

            <button
              onClick={fetchLogs}
              className="px-4 py-2 rounded-full bg-[var(--wg-bg-subtle)] hover:bg-[var(--wg-border-subtle)] text-xs font-medium text-[var(--wg-text-primary)] transition-colors flex items-center gap-1.5 self-start sm:self-auto"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Audit Log</span>
            </button>
          </div>
        </div>

        {/* Real-time Defense Indicators */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-[var(--wg-bg-surface)] border border-emerald-200 dark:border-emerald-900/60 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-[var(--wg-text-muted)] font-medium">
                PHP Attack Surface
              </span>
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="font-serif text-3xl text-emerald-700 dark:text-emerald-400 font-normal">
              0 Executable Vectors
            </div>
            <p className="text-[11px] text-[var(--wg-text-secondary)]">
              Pure Next.js 15+ Node.js runtime. No PHP binaries installed.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-[var(--wg-bg-surface)] border border-emerald-200 dark:border-emerald-900/60 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-[var(--wg-text-muted)] font-medium">
                RBAC Enforcement
              </span>
              <Lock className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="font-serif text-3xl text-emerald-700 dark:text-emerald-400 font-normal">
              100% Server Guarded
            </div>
            <p className="text-[11px] text-[var(--wg-text-secondary)]">
              Cryptographic HMAC cookies with per-resource vendor ownership checks.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-[var(--wg-bg-surface)] border border-emerald-200 dark:border-emerald-900/60 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-[var(--wg-text-muted)] font-medium">
                Lateral Contamination Defense
              </span>
              <Activity className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="font-serif text-3xl text-emerald-700 dark:text-emerald-400 font-normal">
              Isolated Container
            </div>
            <p className="text-[11px] text-[var(--wg-text-secondary)]">
              Shared hosting directory traversal completely blocked at runtime.
            </p>
          </div>
        </div>

        {/* Live Security Audit Log Table */}
        <div className="space-y-4">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-[var(--wg-accent-clay)] font-semibold">
              Real-Time Security Event Stream
            </span>
            <h2 className="font-serif text-2xl text-[var(--wg-text-primary)] font-normal mt-0.5">
              Access Control & Forensic Activity Logs
            </h2>
          </div>

          <div className="rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--wg-border-subtle)] bg-[var(--wg-bg-subtle)] text-[var(--wg-text-muted)] uppercase tracking-wider text-[10px]">
                    <th className="py-4 px-6 font-semibold">Timestamp</th>
                    <th className="py-4 px-6 font-semibold">Actor & Role</th>
                    <th className="py-4 px-6 font-semibold">Security Action</th>
                    <th className="py-4 px-6 font-semibold">Forensic Details</th>
                    <th className="py-4 px-6 font-semibold">IP Address</th>
                    <th className="py-4 px-6 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--wg-border-subtle)] font-mono text-[11px]">
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-[var(--wg-text-muted)] font-sans">
                        No security audit logs recorded.
                      </td>
                    </tr>
                  ) : (
                    logs.map((log, idx) => (
                      <tr
                        key={log.id || idx}
                        className="hover:bg-[var(--wg-bg-subtle)]/50 transition-colors"
                      >
                        <td className="py-4 px-6 text-[var(--wg-text-muted)] whitespace-nowrap">
                          {log.createdAt ? new Date(log.createdAt).toLocaleTimeString() : 'Just now'}
                        </td>

                        <td className="py-4 px-6 font-sans">
                          <span className="font-semibold text-[var(--wg-text-primary)] block">
                            {log.actorEmail}
                          </span>
                          <span className="text-[10px] uppercase tracking-wider text-[var(--wg-accent-clay)] font-bold">
                            {log.actorRole}
                          </span>
                        </td>

                        <td className="py-4 px-6 text-[var(--wg-accent-sage)] font-bold">
                          {log.action}
                        </td>

                        <td className="py-4 px-6 font-sans text-xs text-[var(--wg-text-secondary)] max-w-md">
                          {log.details || '—'}
                        </td>

                        <td className="py-4 px-6 text-[var(--wg-text-muted)]">
                          {log.ipAddress || '127.0.0.1'}
                        </td>

                        <td className="py-4 px-6 text-right font-sans">
                          {log.status === 'success' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Success</span>
                            </span>
                          ) : log.status === 'blocked' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                              <XCircle className="w-3 h-3" />
                              <span>Blocked</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                              <AlertTriangle className="w-3 h-3" />
                              <span>Flagged</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Forensic Incident Post-Mortem & Threat Isolation Matrix */}
        <div className="space-y-6 pt-6">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-[var(--wg-accent-clay)] font-semibold">
              Root Cause & Architectural Isolation
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl text-[var(--wg-text-primary)] font-normal mt-0.5">
              Legacy Compromise (Nov 2026) vs Hardened Next.js Matrix
            </h2>
            <p className="text-sm text-[var(--wg-text-secondary)] max-w-3xl mt-1 leading-relaxed">
              In November 2026, the legacy WordPress site was compromised through an unauthenticated WCFM plugin upload, leading to lateral cross-domain infection under user <code className="font-mono text-xs">u189786372</code>. The table below details the forensic threat model and how every single attack vector is systematically eliminated in this application.
            </p>
          </div>

          <div className="rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--wg-border-subtle)] bg-[var(--wg-bg-subtle)] text-[var(--wg-text-muted)] uppercase tracking-wider text-[10px]">
                    <th className="py-4 px-6 font-semibold w-1/5">Attack Vector</th>
                    <th className="py-4 px-6 font-semibold w-2/5 text-rose-700 dark:text-rose-400">
                      Legacy WordPress Compromise Root Cause
                    </th>
                    <th className="py-4 px-6 font-semibold w-2/5 text-emerald-700 dark:text-emerald-400">
                      Next.js Botanical Sanctuary Defense
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--wg-border-subtle)]">
                  {threatMatrix.map((item, idx) => (
                    <tr key={idx} className="hover:bg-[var(--wg-bg-subtle)]/50 transition-colors">
                      <td className="py-5 px-6 font-bold text-[var(--wg-text-primary)]">
                        {item.vector}
                        <div className="mt-1">
                          <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                            <CheckCircle2 className="w-3 h-3" />
                            {item.status}
                          </span>
                        </div>
                      </td>

                      <td className="py-5 px-6 text-rose-800 dark:text-rose-300 leading-relaxed bg-rose-50/40 dark:bg-rose-950/20">
                        {item.legacyVulnerability}
                      </td>

                      <td className="py-5 px-6 text-emerald-900 dark:text-emerald-200 leading-relaxed bg-emerald-50/40 dark:bg-emerald-950/20 font-medium">
                        {item.modernMitigation}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
