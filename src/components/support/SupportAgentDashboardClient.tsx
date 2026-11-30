'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import {
  Headset,
  Search,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Send,
  Lock,
  ShieldCheck,
  UserCheck,
  RefreshCw,
} from 'lucide-react';
import type { SupportTicket, TicketStatus } from '@/lib/marketplaceStore';

interface SupportAgentDashboardClientProps {
  agent: {
    name: string;
    email: string;
    role: string;
  };
}

export function SupportAgentDashboardClient({ agent }: SupportAgentDashboardClientProps) {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Reply & internal note
  const [replyText, setReplyText] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (categoryFilter !== 'all') params.set('category', categoryFilter);
      if (searchQuery.trim()) params.set('q', searchQuery.trim());

      const res = await fetch(`/api/support/tickets?${params.toString()}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setTickets(data.tickets || []);
        if (data.tickets?.length > 0) {
          if (selectedTicket) {
            const refreshed = data.tickets.find((t: SupportTicket) => t.id === selectedTicket.id);
            setSelectedTicket(refreshed || data.tickets[0]);
          } else {
            setSelectedTicket(data.tickets[0]);
          }
        } else {
          setSelectedTicket(null);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, categoryFilter]);

  const metrics = useMemo(() => {
    const openCount = tickets.filter((t) => t.status === 'open').length;
    const invCount = tickets.filter((t) => t.status === 'in_investigation').length;
    const urgentCount = tickets.filter(
      (t) => (t.priority === 'urgent' || t.priority === 'high') && t.status !== 'resolved' && t.status !== 'closed'
    ).length;
    const resolvedCount = tickets.filter((t) => t.status === 'resolved' || t.status === 'closed').length;
    return { openCount, invCount, urgentCount, resolvedCount };
  }, [tickets]);

  const handleStatusChange = async (newStatus: TicketStatus, resolutionNote?: string) => {
    if (!selectedTicket) return;
    setUpdatingStatus(true);
    try {
      const res = await fetch(`/api/support/tickets/${selectedTicket.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          resolutionNote,
          assignedToAgentEmail: agent.email,
          assignedToAgentName: agent.name,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.ticket) {
        setSelectedTicket(data.ticket);
        setTickets((prev) =>
          prev.map((t) => (t.id === data.ticket.id ? data.ticket : t))
        );
      }
    } catch {
      // ignore
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handlePostMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    setSendingReply(true);
    try {
      const res = await fetch(`/api/support/tickets/${selectedTicket.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: replyText.trim(),
          isInternalNote,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.message) {
        const updatedTicket = {
          ...selectedTicket,
          messages: [...selectedTicket.messages, data.message],
        };
        setSelectedTicket(updatedTicket);
        setTickets((prev) =>
          prev.map((t) => (t.id === updatedTicket.id ? updatedTicket : t))
        );
        setReplyText('');
      }
    } catch {
      // ignore
    } finally {
      setSendingReply(false);
    }
  };

  const priorityBadge = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30';
      case 'high':
        return 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30';
      default:
        return 'bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-transparent';
    }
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-amber-500/15 text-amber-700 dark:text-amber-300';
      case 'in_investigation':
        return 'bg-blue-500/15 text-blue-700 dark:text-blue-300';
      case 'waiting_on_customer':
        return 'bg-purple-500/15 text-purple-700 dark:text-purple-300';
      case 'resolved':
      case 'closed':
        return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
      default:
        return 'bg-stone-200 text-stone-700';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-stone-200 dark:border-stone-800">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--wg-accent-sage)] mb-1">
            <Headset className="w-4 h-4" />
            <span>Customer Care Command Center</span>
          </div>
          <h1 className="font-serif text-3xl text-stone-900 dark:text-stone-50">
            Grievance &amp; Support Desk
          </h1>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
            Signed in as <strong>{agent.name}</strong> ({agent.role})
          </p>
        </div>

        <button
          type="button"
          onClick={loadTickets}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-xs font-semibold hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors self-start"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1a1f1b] border border-stone-200 dark:border-stone-800">
          <span className="text-xs text-stone-500 uppercase font-semibold block">New / Open</span>
          <span className="font-serif text-3xl text-amber-600 dark:text-amber-400 mt-1 block">
            {metrics.openCount}
          </span>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1a1f1b] border border-stone-200 dark:border-stone-800">
          <span className="text-xs text-stone-500 uppercase font-semibold block">In Investigation</span>
          <span className="font-serif text-3xl text-blue-600 dark:text-blue-400 mt-1 block">
            {metrics.invCount}
          </span>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1a1f1b] border border-stone-200 dark:border-stone-800">
          <span className="text-xs text-stone-500 uppercase font-semibold block">Urgent / SLA Risk</span>
          <span className="font-serif text-3xl text-red-600 dark:text-red-400 mt-1 block">
            {metrics.urgentCount}
          </span>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1a1f1b] border border-stone-200 dark:border-stone-800">
          <span className="text-xs text-stone-500 uppercase font-semibold block">Resolved</span>
          <span className="font-serif text-3xl text-emerald-600 dark:text-emerald-400 mt-1 block">
            {metrics.resolvedCount}
          </span>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3 bg-stone-50 dark:bg-[#1a1f1b] p-4 rounded-2xl border border-stone-200 dark:border-stone-800">
        <div className="flex-1 flex items-center gap-2 bg-white dark:bg-[#121613] px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700">
          <Search className="w-4 h-4 text-stone-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadTickets()}
            placeholder="Search Ticket #, Order #, Customer Name or Email..."
            className="flex-1 bg-transparent text-xs focus:outline-none"
          />
          <button
            type="button"
            onClick={loadTickets}
            className="text-xs font-semibold text-[var(--wg-accent-sage)] hover:underline"
          >
            Search
          </button>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-white dark:bg-[#121613] border border-stone-300 dark:border-stone-700 text-xs font-medium"
        >
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_investigation">In Investigation</option>
          <option value="waiting_on_customer">Waiting on Customer</option>
          <option value="resolved">Resolved</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-white dark:bg-[#121613] border border-stone-300 dark:border-stone-700 text-xs font-medium"
        >
          <option value="all">All Categories</option>
          <option value="damaged_product">Damaged Product</option>
          <option value="size_exchange">Size Exchange</option>
          <option value="delivery_delay">Delivery Delay</option>
          <option value="refund_status">Refund Status</option>
          <option value="wrong_item">Wrong Item</option>
        </select>
      </div>

      {/* Main Split Queue & Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Ticket Queue */}
        <div className="lg:col-span-4 space-y-3 max-h-[680px] overflow-y-auto pr-1">
          {loading ? (
            <div className="py-12 text-center text-xs text-stone-500">Loading queue...</div>
          ) : tickets.length === 0 ? (
            <div className="py-12 text-center text-xs text-stone-500 bg-stone-50 dark:bg-[#1a1f1b] rounded-2xl border border-stone-200 dark:border-stone-800">
              No tickets match current filters.
            </div>
          ) : (
            tickets.map((t) => {
              const isActive = selectedTicket?.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTicket(t)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all space-y-2 ${
                    isActive
                      ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 border-stone-900 shadow-md'
                      : 'bg-white dark:bg-[#1a1f1b] border-stone-200 dark:border-stone-800 hover:border-stone-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold">{t.ticketNumber}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase ${
                        isActive
                          ? 'bg-white/20 text-white dark:bg-black/15 dark:text-stone-900'
                          : priorityBadge(t.priority)
                      }`}
                    >
                      {t.priority}
                    </span>
                  </div>
                  <h4 className="font-serif text-sm font-medium line-clamp-1">{t.subject}</h4>
                  <div
                    className={`text-[11px] flex items-center justify-between ${
                      isActive ? 'text-stone-300 dark:text-stone-600' : 'text-stone-500'
                    }`}
                  >
                    <span>{t.customerName}</span>
                    <span className="uppercase text-[10px] font-semibold">
                      {t.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right: Active Ticket Workspace */}
        <div className="lg:col-span-8">
          {selectedTicket ? (
            <div className="bg-white dark:bg-[#1a1f1b] border border-stone-200 dark:border-stone-800 rounded-3xl overflow-hidden flex flex-col">
              {/* Ticket Header & Actions */}
              <div className="p-6 border-b border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-900/40 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-[var(--wg-accent-sage)]">
                      {selectedTicket.ticketNumber}
                    </span>
                    <span
                      className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold uppercase ${statusBadge(
                        selectedTicket.status
                      )}`}
                    >
                      {selectedTicket.status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  {/* Status Controls */}
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      disabled={updatingStatus}
                      value={selectedTicket.status}
                      onChange={(e) => handleStatusChange(e.target.value as TicketStatus)}
                      className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#121613] border border-stone-300 dark:border-stone-700 text-xs font-semibold"
                    >
                      <option value="open">Open</option>
                      <option value="in_investigation">In Investigation</option>
                      <option value="waiting_on_customer">Waiting on Customer</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>

                    {selectedTicket.status !== 'resolved' && (
                      <button
                        type="button"
                        disabled={updatingStatus}
                        onClick={() =>
                          handleStatusChange('resolved', 'Issue resolved by Customer Care Executive.')
                        }
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mark Resolved</span>
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="font-serif text-xl text-stone-900 dark:text-stone-50">
                    {selectedTicket.subject}
                  </h3>
                  <div className="flex flex-wrap gap-4 text-xs text-stone-600 dark:text-stone-400 mt-2">
                    <span>Customer: <strong>{selectedTicket.customerName}</strong> ({selectedTicket.customerEmail})</span>
                    {selectedTicket.customerPhone && (
                      <span>Phone: <strong>{selectedTicket.customerPhone}</strong></span>
                    )}
                    {selectedTicket.orderNumber && (
                      <span>Order: <strong className="font-mono">{selectedTicket.orderNumber}</strong></span>
                    )}
                  </div>
                </div>

                {/* Evidence Photos if any */}
                {selectedTicket.attachments && selectedTicket.attachments.length > 0 && (
                  <div className="pt-2">
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-stone-500 block mb-1.5">
                      Customer Evidence Photos
                    </span>
                    <div className="flex gap-2">
                      {selectedTicket.attachments.map((url, idx) => (
                        <a
                          key={idx}
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="relative w-16 h-16 rounded-xl overflow-hidden border border-stone-300 hover:ring-2 hover:ring-emerald-500"
                        >
                          <Image src={url} alt="Proof" fill sizes="64px" className="object-cover" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Conversation History */}
              <div className="p-6 space-y-4 max-h-[380px] overflow-y-auto">
                {selectedTicket.messages.map((msg) => {
                  const isAgent = msg.senderRole === 'support_agent';
                  const isSystem = msg.senderRole === 'system';

                  if (isSystem) {
                    return (
                      <div key={msg.id} className="text-center py-1">
                        <span className="text-[10px] px-3 py-1 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-500">
                          {msg.content}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isAgent ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm space-y-1.5 ${
                          msg.isInternalNote
                            ? 'bg-amber-500/15 border border-amber-500/30 text-amber-900 dark:text-amber-200'
                            : isAgent
                            ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                            : 'bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-100'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-4 text-[10px] opacity-75">
                          <span className="font-semibold flex items-center gap-1">
                            {msg.isInternalNote && <Lock className="w-3 h-3" />}
                            {msg.senderName}
                            {msg.isInternalNote && ' (Internal Note)'}
                          </span>
                          <span>
                            {new Date(msg.timestamp).toLocaleTimeString('en-IN', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Agent Reply Composer */}
              <form
                onSubmit={handlePostMessage}
                className="p-4 border-t border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/30 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsInternalNote(false)}
                      className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                        !isInternalNote
                          ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                          : 'text-stone-500 hover:text-stone-900'
                      }`}
                    >
                      Public Reply to Customer
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsInternalNote(true)}
                      className={`px-3 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                        isInternalNote
                          ? 'bg-amber-500 text-white'
                          : 'text-stone-500 hover:text-stone-900'
                      }`}
                    >
                      <Lock className="w-3 h-3" />
                      <span>Internal Staff Note</span>
                    </button>
                  </div>

                  {/* Quick Macro */}
                  <button
                    type="button"
                    onClick={() =>
                      setReplyText(
                        'Namaste! We have scheduled a complimentary Delhivery reverse pickup for tomorrow and dispatched your replacement item. Your updated tracking ID will reflect within 12 hours.'
                      )
                    }
                    className="text-[11px] font-medium text-[var(--wg-accent-sage)] hover:underline"
                  >
                    + Insert Pickup &amp; Replacement Macro
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={
                      isInternalNote
                        ? 'Write an internal note visible only to support staff...'
                        : 'Write a compassionate, helpful reply to the customer...'
                    }
                    className="flex-1 px-4 py-2.5 rounded-xl bg-white dark:bg-[#121613] border border-stone-300 dark:border-stone-700 text-xs sm:text-sm"
                  />
                  <button
                    type="submit"
                    disabled={sendingReply || !replyText.trim()}
                    className={`px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 ${
                      isInternalNote
                        ? 'bg-amber-600 text-white'
                        : 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                    }`}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isInternalNote ? 'Save Note' : 'Send Reply'}</span>
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="py-20 text-center bg-stone-50 dark:bg-[#1a1f1b] rounded-3xl border border-stone-200 dark:border-stone-800 text-sm text-stone-500">
              Select a support ticket from the queue to inspect and resolve.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
