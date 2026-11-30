import { NextRequest, NextResponse } from 'next/server';
import {
  getSupportTicketById,
  addTicketMessage,
} from '@/lib/marketplaceStore';
import { getCurrentUser } from '@/lib/auth';
import { checkRateLimit, createRateLimitResponse, RateLimiters } from '@/lib/rateLimiter';
import { logSecurityAudit } from '@/lib/rbac';
import { sanitizeText, sanitizeMultiline } from '@/lib/sanitizer';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: RouteContext) {
  const rateCheck = await checkRateLimit(request, RateLimiters.checkout);
  if (!rateCheck.success) {
    return createRateLimitResponse(rateCheck);
  }

  const { id } = await params;
  const ticket = getSupportTicketById(id);

  if (!ticket) {
    return NextResponse.json(
      { success: false, error: 'Support ticket not found.' },
      { status: 404 }
    );
  }

  const user = await getCurrentUser();

  try {
    const body = await request.json();
    const { content, attachments, isInternalNote, guestEmail, guestName } = body;

    if (!content || !content.trim()) {
      return NextResponse.json(
        { success: false, error: 'Message content cannot be empty.' },
        { status: 400 }
      );
    }

    // Determine sender identity
    let senderRole: 'customer' | 'support_agent' = 'customer';
    let senderName = '';
    let senderEmail = '';

    if (user && (user.role === 'support_agent' || user.role === 'super_admin')) {
      senderRole = 'support_agent';
      senderName = user.name;
      senderEmail = user.email;
    } else if (user) {
      senderRole = 'customer';
      senderName = user.name;
      senderEmail = user.email;

      // Customer can only reply to their own ticket
      if (user.email.toLowerCase() !== ticket.customerEmail.toLowerCase()) {
        return NextResponse.json(
          { success: false, error: 'Unauthorized to reply to this ticket.' },
          { status: 403 }
        );
      }
    } else {
      // Guest verification
      if (!guestEmail || guestEmail.toLowerCase() !== ticket.customerEmail.toLowerCase()) {
        return NextResponse.json(
          { success: false, error: 'Verification email does not match ticket owner.' },
          { status: 403 }
        );
      }
      senderRole = 'customer';
      senderName = guestName || ticket.customerName;
      senderEmail = guestEmail;
    }

    // Disallow customers from posting internal notes
    const finalIsInternal = senderRole === 'support_agent' ? Boolean(isInternalNote) : false;

    const newMsg = addTicketMessage(ticket.id, {
      senderRole,
      senderName: sanitizeText(senderName, 80),
      senderEmail: sanitizeText(senderEmail, 120),
      content: sanitizeMultiline(content, 3000),
      attachments: Array.isArray(attachments) ? attachments.slice(0, 4) : [],
      isInternalNote: finalIsInternal,
    });

    if (!newMsg) {
      return NextResponse.json(
        { success: false, error: 'Failed to record message.' },
        { status: 500 }
      );
    }

    await logSecurityAudit({
      actorEmail: senderEmail,
      actorRole: user?.role || 'guest',
      action: 'SUPPORT_MESSAGE_POSTED',
      details: `Posted message on ticket ${ticket.ticketNumber} (${senderRole}${finalIsInternal ? ' - internal' : ''})`,
      status: 'success',
    });

    return NextResponse.json({
      success: true,
      message: newMsg,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message || 'Server error.' },
      { status: 500 }
    );
  }
}
