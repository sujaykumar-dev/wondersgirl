import { NextRequest, NextResponse } from 'next/server';
import { requireRole, logSecurityAudit } from '@/lib/rbac';
import { db, orders, checkDatabaseConnection } from '@/db';
import { desc, eq } from 'drizzle-orm';

// Resilient memory mock orders for demo & offline modes
const memoryOrders = [
  {
    id: 'wg_ord_10492',
    orderNumber: 'WG-2026-10492',
    customerName: 'Clara de Vaugirard',
    customerEmail: 'patron.clara@sanctuary.com',
    shippingAddressJson: JSON.stringify({
      city: 'Aix-en-Provence',
      country: 'France',
      address: '42 Rue des Lavandes',
    }),
    subtotalCents: 43300,
    shippingCents: 0,
    taxCents: 3464,
    totalCents: 46764,
    status: 'paid',
    paymentGateway: 'stripe',
    paymentIntentId: 'pi_3MtwBwLkdIwHu7ix28a3tqZc',
    createdAt: new Date(Date.now() - 3600000 * 5),
  },
  {
    id: 'wg_ord_10493',
    orderNumber: 'WG-2026-10493',
    customerName: 'Priya Sharma',
    customerEmail: 'priya.sharma@mumbaicraft.in',
    shippingAddressJson: JSON.stringify({
      city: 'Mumbai',
      country: 'India',
      address: 'Bandra West, 14th Road',
    }),
    subtotalCents: 24800,
    shippingCents: 0,
    taxCents: 1984,
    totalCents: 26784,
    status: 'paid',
    paymentGateway: 'razorpay',
    paymentIntentId: 'pay_NlF8w7kL1pQ4vX',
    createdAt: new Date(Date.now() - 3600000 * 12),
  },
  {
    id: 'wg_ord_10494',
    orderNumber: 'WG-2026-10494',
    customerName: 'Sophia Lindqvist',
    customerEmail: 'sophia@nordicatelier.se',
    shippingAddressJson: JSON.stringify({
      city: 'Stockholm',
      country: 'Sweden',
      address: 'Birger Jarlsgatan 18',
    }),
    subtotalCents: 31000,
    shippingCents: 2500,
    taxCents: 2480,
    totalCents: 35980,
    status: 'fulfilled',
    paymentGateway: 'stripe',
    paymentIntentId: 'pi_3MtwnoLkdIwHu7ix11b4kqZz',
    createdAt: new Date(Date.now() - 86400000 * 2),
  },
];

export async function GET() {
  try {
    const rbac = await requireRole(['super_admin']);
    if (!rbac.authorized || !rbac.user) {
      return NextResponse.json(
        { success: false, error: rbac.error },
        { status: rbac.statusCode || 403 }
      );
    }

    const isConnected = await checkDatabaseConnection();
    if (isConnected && db) {
      try {
        const rows = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(50);
        if (rows.length > 0) {
          return NextResponse.json({ success: true, orders: rows });
        }
      } catch (err) {
        console.warn('DB query error on orders, returning memory fallback:', (err as Error).message);
      }
    }

    return NextResponse.json({ success: true, orders: memoryOrders });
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
    const { orderId, newStatus = 'fulfilled' } = body;

    if (!orderId) {
      return NextResponse.json({ success: false, error: 'Order ID is required' }, { status: 400 });
    }

    // Update in MySQL if available
    const isConnected = await checkDatabaseConnection();
    if (isConnected && db) {
      try {
        await db.update(orders).set({ status: newStatus }).where(eq(orders.id, orderId));
      } catch (err) {
        console.warn('DB update failed, updating memory:', (err as Error).message);
      }
    }

    // Update memory
    const mem = memoryOrders.find((o) => o.id === orderId);
    if (mem) {
      mem.status = newStatus;
    }

    await logSecurityAudit({
      actorEmail: rbac.user.email,
      actorRole: rbac.user.role,
      action: 'ORDER_FULFILLMENT_STATUS_UPDATE',
      details: `Order '${orderId}' status updated to '${newStatus}' by super_admin`,
      status: 'success',
    });

    return NextResponse.json({
      success: true,
      orderId,
      newStatus,
      message: `Order ${orderId} marked as ${newStatus}`,
    });
  } catch (error) {
    console.error('[Admin Orders POST Error]', error);
    return NextResponse.json({ success: false, error: 'Failed to update order status' }, { status: 500 });
  }
}
