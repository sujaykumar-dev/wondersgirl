import { NextRequest, NextResponse } from 'next/server';
import {
  getSupportTicketById,
  updateTicketStatus,
  assignTicketAgent,
  TicketStatus,
} from '@/lib/marketplaceStore';
import { requireRole } from '@/lib/rbac';
import { logSecurityAudit } from '@/lib/rbac';
import { sanitizeText, sanitizeMultiline } from '@/lib/sanitizer';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  // Only Support Agents and Super Admins can update ticket status
  const authCheck = await requireRole(['support_agent', 'super_admin']);
  if (!authCheck.authorized || !authCheck.user) {
    return NextResponse.json(
      { success: false, error: authCheck.error || 'Access denied.' },
      { status: authCheck.statusCode || 403 }
    );
  }

  const { id } = await params;
  const ticket = getSupportTicketById(id);

  if (!ticket) {
    return NextResponse.json(
      { success: false, error: 'Support ticket not found.' },
      { status: 404 }
    );
  }

  try {
    const body = await request.json();
    const { status, resolutionNote, assignedToAgentEmail, assignedToAgentName } = body;

    if (status) {
      updateTicketStatus(
        ticket.id,
        status as TicketStatus,
        authCheck.user.name,
        resolutionNote ? sanitizeMultiline(resolutionNote, 1000) : undefined
      );
    }

    if (assignedToAgentEmail) {
      assignTicketAgent(
        ticket.id,
        sanitizeText(assignedToAgentEmail, 120),
        sanitizeText(assignedToAgentName || 'Assigned Support Agent', 80)
      );
    }

    await logSecurityAudit({
      actorEmail: authCheck.user.email,
      actorRole: authCheck.user.role,
      action: 'SUPPORT_TICKET_STATUS_UPDATED',
      details: `Updated ticket ${ticket.ticketNumber} status to ${status || ticket.status}`,
      status: 'success',
    });

    const updated = getSupportTicketById(ticket.id);

    return NextResponse.json({
      success: true,
      ticket: updated,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: (err as Error).message || 'Server error.' },
      { status: 500 }
    );
  }
}
