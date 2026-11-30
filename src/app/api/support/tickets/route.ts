import { NextRequest, NextResponse } from 'next/server';
import {
  getAllSupportTickets,
  getCustomerSupportTickets,
  getSupportTicketById,
  createSupportTicket,
  TicketCategory,
  TicketPriority,
} from '@/lib/marketplaceStore';
import { getCurrentUser } from '@/lib/auth';
import { checkRateLimit, createRateLimitResponse, RateLimiters } from '@/lib/rateLimiter';
import { logSecurityAudit } from '@/lib/rbac';
import { sanitizeText, sanitizeMultiline } from '@/lib/sanitizer';

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  const { searchParams } = new URL(request.url);

  // 1. Support staff & Super Admin view
  if (user && (user.role === 'super_admin' || user.role === 'support_agent')) {
    let tickets = getAllSupportTickets();

    const statusFilter = searchParams.get('status');
    const categoryFilter = searchParams.get('category');
    const searchQuery = searchParams.get('q')?.toLowerCase().trim();

    if (statusFilter && statusFilter !== 'all') {
      tickets = tickets.filter((t) => t.status === statusFilter);
    }
    if (categoryFilter && categoryFilter !== 'all') {
      tickets = tickets.filter((t) => t.category === categoryFilter);
    }
    if (searchQuery) {
      tickets = tickets.filter(
        (t) =>
          t.ticketNumber.toLowerCase().includes(searchQuery) ||
          t.customerName.toLowerCase().includes(searchQuery) ||
          t.customerEmail.toLowerCase().includes(searchQuery) ||
          (t.orderNumber && t.orderNumber.toLowerCase().includes(searchQuery)) ||
          t.subject.toLowerCase().includes(searchQuery)
      );
    }

    return NextResponse.json({ success: true, tickets });
  }

  // 2. Specific ticket lookup by ticketNumber & email (e.g. for guest self-service)
  const lookupTicket = searchParams.get('ticketNumber');
  const lookupEmail = searchParams.get('email')?.toLowerCase().trim();

  if (lookupTicket) {
    const ticket = getSupportTicketById(lookupTicket);
    if (!ticket) {
      return NextResponse.json(
        { success: false, error: 'Ticket not found.' },
        { status: 404 }
      );
    }

    // Require matching email or logged in user
    if (!user || user.email.toLowerCase() !== ticket.customerEmail.toLowerCase()) {
      if (!lookupEmail || lookupEmail !== ticket.customerEmail.toLowerCase()) {
        return NextResponse.json(
          { success: false, error: 'Please enter the email associated with this ticket to view details.' },
          { status: 403 }
        );
      }
    }

    // Filter out internal notes for customers
    const sanitizedMessages = ticket.messages.filter((m) => !m.isInternalNote);
    return NextResponse.json({
      success: true,
      ticket: { ...ticket, messages: sanitizedMessages },
    });
  }

  // 3. Authenticated customer viewing their own tickets
  if (user) {
    const customerTickets = getCustomerSupportTickets(user.email).map((t) => ({
      ...t,
      messages: t.messages.filter((m) => !m.isInternalNote),
    }));
    return NextResponse.json({ success: true, tickets: customerTickets });
  }

  return NextResponse.json(
    { success: false, error: 'Please sign in or provide ticket reference number to view support history.' },
    { status: 401 }
  );
}

export async function POST(request: NextRequest) {
  const rateCheck = await checkRateLimit(request, RateLimiters.checkout);
  if (!rateCheck.success) {
    return createRateLimitResponse(rateCheck);
  }

  try {
    const body = await request.json();
    const {
      customerEmail,
      customerName,
      customerPhone,
      orderNumber,
      category,
      priority,
      subject,
      description,
      attachments,
    } = body;

    const user = await getCurrentUser();

    const finalEmail = user?.email || customerEmail;
    const finalName = user?.name || customerName;

    if (!finalEmail || !finalName || !subject || !description || !category) {
      return NextResponse.json(
        { success: false, error: 'Please fill in all required fields (Name, Email, Issue Category, Subject, Description).' },
        { status: 400 }
      );
    }

    const ticket = createSupportTicket({
      customerEmail: sanitizeText(finalEmail.toLowerCase().trim(), 120),
      customerName: sanitizeText(finalName.trim(), 80),
      customerPhone: customerPhone ? sanitizeText(customerPhone.trim(), 30) : undefined,
      orderNumber: orderNumber ? sanitizeText(orderNumber.trim(), 40) : undefined,
      category: category as TicketCategory,
      priority: (priority as TicketPriority) || 'normal',
      subject: sanitizeText(subject.trim(), 150),
      description: sanitizeMultiline(description.trim(), 3000),
      attachments: Array.isArray(attachments) ? attachments.slice(0, 4) : [],
    });

    await logSecurityAudit({
      actorEmail: finalEmail,
      actorRole: user?.role || 'guest',
      action: 'SUPPORT_TICKET_FILED',
      details: `Filed grievance ticket ${ticket.ticketNumber} under category ${category}`,
      status: 'success',
    });

    return NextResponse.json({
      success: true,
      ticket,
      message: `Support request received. Your Ticket Reference is ${ticket.ticketNumber}. An executive will review it within 24-48 hours.`,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message || 'Failed to submit support ticket.' },
      { status: 500 }
    );
  }
}
