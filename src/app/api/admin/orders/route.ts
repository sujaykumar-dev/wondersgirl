import { NextRequest, NextResponse } from 'next/server';
import { requireRole, logSecurityAudit } from '@/lib/rbac';
import {
  getAllOrdersList,
  getReturnRequestsList,
  updateOrderAdminStatus,
  processReturnRequestRecord,
  getAllProductsList,
  getVendorProfilesList,
  getAllUsersList,
} from '@/lib/marketplaceStore';

export async function GET() {
  try {
    const rbac = await requireRole(['super_admin']);
    if (!rbac.authorized || !rbac.user) {
      return NextResponse.json(
        { success: false, error: rbac.error },
        { status: rbac.statusCode || 403 }
      );
    }

    const orders = getAllOrdersList();
    const returns = getReturnRequestsList();
    const products = getAllProductsList();
    const vendors = getVendorProfilesList();
    const users = getAllUsersList();

    const grossRevenuePaise = orders
      .filter((o) => o.status !== 'cancelled' && o.status !== 'refunded')
      .reduce((sum, o) => sum + o.totalCents, 0);

    const pendingApprovalsCount = products.filter(
      (p) => p.approvalStatus === 'pending_approval'
    ).length;

    const lowStockCount = products.reduce(
      (acc, p) => acc + p.variants.filter((v) => v.quantityAvailable <= 5).length,
      0
    );

    return NextResponse.json({
      success: true,
      orders,
      returnRequests: returns,
      metrics: {
        grossRevenuePaise,
        totalOrders: orders.length,
        activeVendors: vendors.filter((v) => v.kycStatus === 'verified').length,
        totalVendors: vendors.length,
        totalUsers: users.length,
        pendingApprovalsCount,
        lowStockCount,
        openReturnsCount: returns.filter((r) => r.status === 'requested').length,
      },
    });
  } catch (error) {
    console.error('[Admin Orders GET Error]', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const rbac = await requireRole(['super_admin']);
    if (!rbac.authorized || !rbac.user) {
      return NextResponse.json(
        { success: false, error: rbac.error },
        { status: rbac.statusCode || 403 }
      );
    }

    const body = await request.json();

    if (body.action === 'process_return') {
      const updatedReq = processReturnRequestRecord(
        body.requestId,
        body.decision,
        body.adminNote
      );

      await logSecurityAudit({
        actorEmail: rbac.user.email,
        actorRole: rbac.user.role,
        action: 'ADMIN_RETURN_PROCESSED',
        details: `Return request ${updatedReq.id} for order ${updatedReq.orderNumber} marked as '${updatedReq.status}'.`,
        status: 'success',
      });

      return NextResponse.json({ success: true, returnRequest: updatedReq });
    }

    const { orderId, newStatus = 'fulfilled', courierName, trackingNumber } = body;
    if (!orderId) {
      return NextResponse.json({ success: false, error: 'Order ID is required' }, { status: 400 });
    }

    const updated = updateOrderAdminStatus(orderId, newStatus, {
      courierName,
      trackingNumber,
    });

    await logSecurityAudit({
      actorEmail: rbac.user.email,
      actorRole: rbac.user.role,
      action: 'ORDER_FULFILLMENT_STATUS_UPDATE',
      details: `Order '${updated.orderNumber}' updated to '${newStatus}' by super_admin.`,
      status: 'success',
    });

    return NextResponse.json({
      success: true,
      order: updated,
      orderId: updated.id,
      newStatus,
      message: `Order ${updated.orderNumber} updated to ${newStatus}`,
    });
  } catch (error) {
    console.error('[Admin Orders POST Error]', error);
    return NextResponse.json({ success: false, error: (error as Error).message || 'Failed to update order status' }, { status: 500 });
  }
}
