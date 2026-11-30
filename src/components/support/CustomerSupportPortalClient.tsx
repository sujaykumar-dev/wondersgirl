'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  LifeBuoy,
  PackageX,
  RefreshCw,
  Truck,
  CreditCard,
  ShieldAlert,
  Search,
  Send,
  CheckCircle2,
  Clock,
  MessageSquare,
  FileText,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';
import type { SupportTicket, TicketCategory, TicketPriority } from '@/lib/marketplaceStore';

interface CustomerSupportPortalClientProps {
  currentUser: {
    name: string;
    email: string;
    role: string;
  } | null;
}

const CATEGORIES: Array<{
  id: TicketCategory;
  label: string;
  desc: string;
  icon: React.ElementType;
}> = [
  {
    id: 'damaged_product',
    label: 'Damaged / Defective Item',
    desc: 'Tear, stain, broken bottle, or transit damage',
    icon: PackageX,
  },
  {
    id: 'size_exchange',
    label: 'Size / Fit Exchange',
    desc: 'Request complimentary reverse pickup & swap',
    icon: RefreshCw,
  },
  {
    id: 'delivery_delay',
    label: 'Delivery Delay / Tracking',
    desc: 'Shipment stuck or missed ETA',
    icon: Truck,
  },
  {
    id: 'refund_status',
    label: 'Return & Refund Status',
    desc: 'UPI, card, or bank refund pending',
    icon: CreditCard,
  },
  {
    id: 'wrong_item',
    label: 'Wrong Item / Color Received',
    desc: 'SKU or shade mismatch from order',
    icon: ShieldAlert,
  },
  {
    id: 'payment_invoice',
    label: 'Payment / GST Invoice',
    desc: 'Double charge or B2B GSTIN invoice copy',
    icon: FileText,
  },
];

const SAMPLE_DAMAGE_PHOTO =
  'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80';

export function CustomerSupportPortalClient({ currentUser }: CustomerSupportPortalClientProps) {
  const [activeTab, setActiveTab] = useState<'new' | 'track'>('new');

  // Form states
  const [category, setCategory] = useState<TicketCategory>('damaged_product');
  const [priority, setPriority] = useState<TicketPriority>('normal');
  const [orderNumber, setOrderNumber] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [customerName, setCustomerName] = useState(currentUser?.name || '');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Tracking & Ticket list
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [loadingTickets, setLoadingTickets] = useState(false);

  // Guest lookup fields
  const [lookupTicketNum, setLookupTicketNum] = useState('WG-CARE-2026-8491');
  const [lookupEmail, setLookupEmail] = useState('priya.sharma@gmail.com');
  const [lookupError, setLookupError] = useState<string | null>(null);

  // Reply box
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  useEffect(() => {
    if (currentUser) {
      fetchMyTickets();
    }
  }, [currentUser]);

  const fetchMyTickets = async () => {
    setLoadingTickets(true);
    try {
      const res = await fetch('/api/support/tickets');
      const data = await res.json();
      if (data.success) {
        setTickets(data.tickets || []);
        if (data.tickets?.length > 0 && !selectedTicket) {
          setSelectedTicket(data.tickets[0]);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoadingTickets(false);
    }
  };

  const handleGuestLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLoadingTickets(true);
    try {
      const res = await fetch(
        `/api/support/tickets?ticketNumber=${encodeURIComponent(lookupTicketNum.trim())}&email=${encodeURIComponent(lookupEmail.trim())}`
      );
      const data = await res.json();
      if (res.ok && data.success && data.ticket) {
        setTickets([data.ticket]);
        setSelectedTicket(data.ticket);
      } else {
        setLookupError(data.error || 'Could not find a matching ticket.');
      }
    } catch {
      setLookupError('Network error looking up ticket.');
    } finally {
      setLoadingTickets(false);
    }
  };

  const handleAddAttachment = () => {
    const clean = attachmentUrl.trim();
    if (clean && !attachments.includes(clean)) {
      setAttachments((prev) => [...prev, clean].slice(0, 4));
    }
    setAttachmentUrl('');
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    setSubmitMessage(null);

    try {
      const res = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          orderNumber,
          category,
          priority,
          subject,
          description,
          attachments,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSubmitMessage(data.message);
        setTickets((prev) => [data.ticket, ...prev]);
        setSelectedTicket(data.ticket);
        setSubject('');
        setDescription('');
        setOrderNumber('');
        setAttachments([]);
        setTimeout(() => {
          setActiveTab('track');
        }, 1200);
      } else {
        setSubmitError(data.error || 'Unable to submit support ticket.');
      }
    } catch {
      setSubmitError('Network error submitting complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    setSendingReply(true);
    try {
      const res = await fetch(`/api/support/tickets/${selectedTicket.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: replyText.trim(),
          guestEmail: currentUser ? undefined : selectedTicket.customerEmail,
          guestName: currentUser ? undefined : selectedTicket.customerName,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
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

  const statusBadgeStyle = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';
      case 'in_investigation':
        return 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30';
      case 'waiting_on_customer':
        return 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30';
      case 'resolved':
      case 'closed':
        return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
      default:
        return 'bg-stone-200 text-stone-700';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Hero Header */}
      <div className="bg-stone-50 dark:bg-[#1a1f1b] border border-stone-200 dark:border-stone-800 rounded-3xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
            <LifeBuoy className="w-3.5 h-3.5" />
            <span>Wonders Girl Care &amp; Grievance Redressal</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-stone-900 dark:text-stone-50 font-normal">
            How can we help you today?
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
            Report a damaged item, request a size exchange, track delayed deliveries, or follow up on existing complaints. Every ticket receives a dedicated Care Executive response within 24 hours.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap gap-2 bg-stone-200/70 dark:bg-stone-900 p-1.5 rounded-2xl self-start lg:self-center">
          <button
            type="button"
            onClick={() => setActiveTab('new')}
            className={`px-5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'new'
                ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 shadow-sm'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
            }`}
          >
            File a Complaint / Request
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('track')}
            className={`px-5 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'track'
                ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 shadow-sm'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
            }`}
          >
            <span>Track Existing Ticket</span>
            {tickets.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px]">
                {tickets.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* TAB 1: FILE COMPLAINT */}
      {activeTab === 'new' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Issue Category Picker */}
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              1. Select Issue Category
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3.5 ${
                      isSelected
                        ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 border-stone-900 shadow-md'
                        : 'bg-white dark:bg-[#1a1f1b] border-stone-200 dark:border-stone-800 hover:border-stone-400'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 shrink-0 mt-0.5 ${
                        isSelected
                          ? 'text-amber-400 dark:text-emerald-700'
                          : 'text-[var(--wg-accent-sage)]'
                      }`}
                    />
                    <div>
                      <span className="text-sm font-semibold block">{cat.label}</span>
                      <span
                        className={`text-xs block mt-0.5 ${
                          isSelected
                            ? 'text-stone-300 dark:text-stone-600'
                            : 'text-stone-500 dark:text-stone-400'
                        }`}
                      >
                        {cat.desc}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Complaint Form */}
          <div className="lg:col-span-7 bg-white dark:bg-[#1a1f1b] border border-stone-200 dark:border-stone-800 rounded-3xl p-6 sm:p-8 shadow-xs">
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100 mb-6">
              2. Describe Your Issue
            </h2>

            {submitMessage && (
              <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{submitMessage}</span>
              </div>
            )}

            {submitError && (
              <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 text-xs">
                {submitError}
              </div>
            )}

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Priya Sharma"
                    className="w-full px-4 py-2.5 rounded-xl bg-stone-50 dark:bg-[#121613] border border-stone-300 dark:border-stone-700 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="priya.sharma@gmail.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-stone-50 dark:bg-[#121613] border border-stone-300 dark:border-stone-700 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                    Order Number
                  </label>
                  <input
                    type="text"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    placeholder="WG-2026-69371"
                    className="w-full px-4 py-2.5 rounded-xl bg-stone-50 dark:bg-[#121613] border border-stone-300 dark:border-stone-700 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                    Phone (+91)
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-4 py-2.5 rounded-xl bg-stone-50 dark:bg-[#121613] border border-stone-300 dark:border-stone-700 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                    Urgency
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TicketPriority)}
                    className="w-full px-3 py-2.5 rounded-xl bg-stone-50 dark:bg-[#121613] border border-stone-300 dark:border-stone-700 text-sm"
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent (Event / Damaged)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Short summary of the issue"
                  className="w-full px-4 py-2.5 rounded-xl bg-stone-50 dark:bg-[#121613] border border-stone-300 dark:border-stone-700 text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Detailed Description *
                </label>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Please provide complete details (e.g. item name, issue observed, preferred resolution: refund vs replacement)..."
                  className="w-full px-4 py-2.5 rounded-xl bg-stone-50 dark:bg-[#121613] border border-stone-300 dark:border-stone-700 text-sm"
                />
              </div>

              {/* Photo Proof Attachment */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Attach Supporting Photo (Optional URL)
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={attachmentUrl}
                    onChange={(e) => setAttachmentUrl(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 px-3 py-2 rounded-xl bg-stone-50 dark:bg-[#121613] border border-stone-300 dark:border-stone-700 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddAttachment}
                    className="px-4 py-2 rounded-xl bg-stone-200 dark:bg-stone-800 text-xs font-semibold"
                  >
                    Attach
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAttachments((prev) =>
                        prev.includes(SAMPLE_DAMAGE_PHOTO) ? prev : [...prev, SAMPLE_DAMAGE_PHOTO]
                      )
                    }
                    className="px-3 py-2 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-semibold"
                  >
                    + Sample Proof
                  </button>
                </div>

                {attachments.length > 0 && (
                  <div className="flex gap-2 mt-2">
                    {attachments.map((url, idx) => (
                      <div
                        key={idx}
                        className="relative w-14 h-14 rounded-lg overflow-hidden border border-stone-300"
                      >
                        <Image src={url} alt="Proof" fill sizes="60px" className="object-cover" />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-full bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-semibold uppercase tracking-widest hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {submitting ? 'Submitting Ticket...' : 'Submit Support Request'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: TRACK TICKETS */}
      {activeTab === 'track' && (
        <div className="space-y-8">
          {/* Guest Ticket Lookup Form */}
          {!currentUser && (
            <form
              onSubmit={handleGuestLookup}
              className="bg-white dark:bg-[#1a1f1b] border border-stone-200 dark:border-stone-800 rounded-3xl p-6 flex flex-col sm:flex-row items-end gap-4"
            >
              <div className="flex-1 w-full">
                <label className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Ticket Reference Number
                </label>
                <input
                  type="text"
                  required
                  value={lookupTicketNum}
                  onChange={(e) => setLookupTicketNum(e.target.value)}
                  placeholder="WG-CARE-2026-8491"
                  className="w-full px-4 py-2.5 rounded-xl bg-stone-50 dark:bg-[#121613] border border-stone-300 dark:border-stone-700 text-sm font-mono"
                />
              </div>
              <div className="flex-1 w-full">
                <label className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Registered Email
                </label>
                <input
                  type="email"
                  required
                  value={lookupEmail}
                  onChange={(e) => setLookupEmail(e.target.value)}
                  placeholder="priya.sharma@gmail.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-stone-50 dark:bg-[#121613] border border-stone-300 dark:border-stone-700 text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-semibold uppercase tracking-wider flex items-center gap-2 shrink-0"
              >
                <Search className="w-4 h-4" />
                <span>Track Ticket</span>
              </button>
            </form>
          )}

          {lookupError && (
            <div className="p-4 rounded-2xl bg-red-500/10 text-red-700 dark:text-red-300 text-xs">
              {lookupError}
            </div>
          )}

          {loadingTickets ? (
            <div className="py-12 text-center text-sm text-stone-500">Loading your tickets...</div>
          ) : tickets.length === 0 ? (
            <div className="py-16 text-center bg-stone-50 dark:bg-[#1a1f1b] rounded-3xl border border-stone-200 dark:border-stone-800 space-y-3">
              <MessageSquare className="w-10 h-10 text-stone-400 mx-auto" />
              <p className="text-sm font-medium text-stone-700 dark:text-stone-300">
                No support tickets found.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('new')}
                className="text-xs font-semibold text-[var(--wg-accent-sage)] hover:underline"
              >
                File a new support request →
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Ticket List */}
              <div className="lg:col-span-5 space-y-3">
                {tickets.map((t) => {
                  const isActive = selectedTicket?.id === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTicket(t)}
                      className={`w-full text-left p-5 rounded-2xl border transition-all space-y-2 ${
                        isActive
                          ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 border-stone-900 shadow-md'
                          : 'bg-white dark:bg-[#1a1f1b] border-stone-200 dark:border-stone-800 hover:border-stone-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold">{t.ticketNumber}</span>
                        <span
                          className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold uppercase border ${
                            isActive
                              ? 'bg-white/20 text-white dark:bg-black/15 dark:text-stone-900 border-transparent'
                              : statusBadgeStyle(t.status)
                          }`}
                        >
                          {t.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <h4 className="font-serif text-base font-medium line-clamp-1">{t.subject}</h4>
                      <div
                        className={`text-[11px] flex items-center justify-between ${
                          isActive ? 'text-stone-300 dark:text-stone-600' : 'text-stone-500'
                        }`}
                      >
                        <span>{t.category.replace(/_/g, ' ')}</span>
                        <span>{new Date(t.updatedAt).toLocaleDateString('en-IN')}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right: Live Conversation Thread */}
              {selectedTicket && (
                <div className="lg:col-span-7 bg-white dark:bg-[#1a1f1b] border border-stone-200 dark:border-stone-800 rounded-3xl overflow-hidden flex flex-col">
                  <div className="p-6 border-b border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-900/40 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--wg-accent-sage)]">
                        {selectedTicket.ticketNumber}
                      </span>
                      <span
                        className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold uppercase border ${statusBadgeStyle(
                          selectedTicket.status
                        )}`}
                      >
                        {selectedTicket.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl text-stone-900 dark:text-stone-50">
                      {selectedTicket.subject}
                    </h3>
                    <div className="flex flex-wrap gap-4 text-xs text-stone-500 dark:text-stone-400">
                      {selectedTicket.orderNumber && (
                        <span>Order: <strong className="font-mono">{selectedTicket.orderNumber}</strong></span>
                      )}
                      {selectedTicket.assignedToAgentName && (
                        <span>Executive: <strong>{selectedTicket.assignedToAgentName}</strong></span>
                      )}
                    </div>
                  </div>

                  {/* Message Thread */}
                  <div className="p-6 space-y-4 max-h-[420px] overflow-y-auto">
                    {selectedTicket.messages.map((msg) => {
                      const isAgent = msg.senderRole === 'support_agent';
                      const isSystem = msg.senderRole === 'system';

                      if (isSystem) {
                        return (
                          <div key={msg.id} className="text-center py-2">
                            <span className="text-[11px] px-3 py-1 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-500">
                              {msg.content}
                            </span>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${isAgent ? 'items-start' : 'items-end'}`}
                        >
                          <div
                            className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm space-y-1.5 ${
                              isAgent
                                ? 'bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-100'
                                : 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-4 text-[10px] opacity-75">
                              <span className="font-semibold">{msg.senderName}</span>
                              <span>
                                {new Date(msg.timestamp).toLocaleTimeString('en-IN', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                            <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                            {msg.attachments && msg.attachments.length > 0 && (
                              <div className="flex gap-2 pt-2">
                                {msg.attachments.map((url, idx) => (
                                  <div
                                    key={idx}
                                    className="relative w-16 h-16 rounded-lg overflow-hidden border border-white/20"
                                  >
                                    <Image src={url} alt="Attachment" fill sizes="64px" className="object-cover" />
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Reply Box */}
                  {selectedTicket.status !== 'closed' && (
                    <form
                      onSubmit={handleSendReply}
                      className="p-4 border-t border-stone-200 dark:border-stone-800 flex gap-2 bg-stone-50/50 dark:bg-stone-900/30"
                    >
                      <input
                        type="text"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write a follow-up message to our Care Executive..."
                        className="flex-1 px-4 py-2.5 rounded-xl bg-white dark:bg-[#121613] border border-stone-300 dark:border-stone-700 text-xs sm:text-sm"
                      />
                      <button
                        type="submit"
                        disabled={sendingReply || !replyText.trim()}
                        className="px-5 py-2.5 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send</span>
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Statutory Indian Grievance Redressal Officer Box */}
      <div className="bg-stone-100/80 dark:bg-[#161a17] border border-stone-200 dark:border-stone-800 rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-widest font-bold text-[var(--wg-accent-sage)]">
              Consumer Protection (E-Commerce) Rules, 2020 Compliance
            </span>
            <h3 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              Grievance Redressal Officer
            </h3>
            <p className="text-xs text-stone-600 dark:text-stone-400 max-w-2xl">
              In accordance with Information Technology Act 2000 &amp; Consumer Protection Rules, all complaints are acknowledged within 48 hours and resolved within 30 days.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-stone-700 dark:text-stone-300 shrink-0">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[var(--wg-accent-sage)]" />
              <span>grievance@wondersgirl.com</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[var(--wg-accent-sage)]" />
              <span>+91 80 4920 1800 (Mon-Sat)</span>
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <MapPin className="w-4 h-4 text-[var(--wg-accent-sage)] shrink-0" />
              <span>Mr. Aarav Mathur · Indiranagar, Bengaluru, Karnataka - 560038</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
