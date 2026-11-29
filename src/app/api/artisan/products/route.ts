import { NextRequest, NextResponse } from 'next/server';
import { requireRole, logSecurityAudit } from '@/lib/rbac';
import { checkRateLimit, createRateLimitResponse, RateLimiters } from '@/lib/rateLimiter';
import {
  getAllProductsList,
  getVendorProductsList,
  getCategoriesList,
  createProductRecord,
  updateProductRecord,
  deleteProductRecord,
} from '@/lib/marketplaceStore';

export async function GET(request: NextRequest) {
  const rateCheck = await checkRateLimit(request, RateLimiters.artisan);
  if (!rateCheck.success) {
    return createRateLimitResponse(rateCheck);
  }

  const rbac = await requireRole(['artisan_vendor', 'super_admin']);
  if (!rbac.authorized || !rbac.user) {
    return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.statusCode || 403 });
  }

  const products =
    rbac.user.role === 'super_admin'
      ? getAllProductsList()
      : getVendorProductsList(rbac.user.id);

  return NextResponse.json({
    success: true,
    products,
    categories: getCategoriesList(),
  });
}

export async function POST(request: NextRequest) {
  try {
    const rateCheck = await checkRateLimit(request, RateLimiters.artisan);
    if (!rateCheck.success) {
      return createRateLimitResponse(rateCheck);
    }

    const rbac = await requireRole(['artisan_vendor', 'super_admin']);
    if (!rbac.authorized || !rbac.user) {
      return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.statusCode || 403 });
    }

    const body = await request.json();
    if (!body.title || !body.description || !body.categorySlug || !body.fabricDetails) {
      return NextResponse.json(
        { success: false, error: 'Title, category, description, and fabric/material details are required.' },
        { status: 400 }
      );
    }

    const created = createProductRecord(body, {
      id: rbac.user.id,
      role: rbac.user.role,
    });

    await logSecurityAudit({
      actorEmail: rbac.user.email,
      actorRole: rbac.user.role,
      action: 'SELLER_PRODUCT_CREATED',
      details: `Created product "${created.title}" (${created.id}) with ${created.variants.length} variant(s). Status: ${created.approvalStatus}.`,
      status: 'success',
    });

    return NextResponse.json({
      success: true,
      product: created,
      message:
        created.approvalStatus === 'approved'
          ? 'Product published directly to storefront.'
          : 'Product submitted for Admin approval. It will appear live once reviewed.',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Failed to create product' },
      { status: 400 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const rateCheck = await checkRateLimit(request, RateLimiters.artisan);
    if (!rateCheck.success) {
      return createRateLimitResponse(rateCheck);
    }

    const rbac = await requireRole(['artisan_vendor', 'super_admin']);
    if (!rbac.authorized || !rbac.user) {
      return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.statusCode || 403 });
    }

    const body = await request.json();
    if (!body.id) {
      return NextResponse.json({ success: false, error: 'Product ID is required' }, { status: 400 });
    }

    const updated = updateProductRecord(body.id, body, {
      id: rbac.user.id,
      role: rbac.user.role,
    });

    await logSecurityAudit({
      actorEmail: rbac.user.email,
      actorRole: rbac.user.role,
      action: 'SELLER_PRODUCT_UPDATED',
      details: `Updated product "${updated.title}" (${updated.id}).`,
      status: 'success',
    });

    return NextResponse.json({ success: true, product: updated });
  } catch (error) {
    const msg = (error as Error).message;
    if (msg === 'FORBIDDEN_VENDOR_SCOPE') {
      const rbac = await requireRole(['artisan_vendor', 'super_admin']);
      if (rbac.user) {
        await logSecurityAudit({
          actorEmail: rbac.user.email,
          actorRole: rbac.user.role,
          action: 'CROSS_VENDOR_MODIFICATION_BLOCKED',
          details: `Seller attempted to edit another seller's product.`,
          status: 'blocked',
        });
      }
      return NextResponse.json(
        { success: false, error: 'Forbidden: You can only edit products in your own store.' },
        { status: 403 }
      );
    }
    return NextResponse.json({ success: false, error: msg || 'Failed to update product' }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const rateCheck = await checkRateLimit(request, RateLimiters.artisan);
    if (!rateCheck.success) {
      return createRateLimitResponse(rateCheck);
    }

    const rbac = await requireRole(['artisan_vendor', 'super_admin']);
    if (!rbac.authorized || !rbac.user) {
      return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.statusCode || 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Product ID is required' }, { status: 400 });
    }

    deleteProductRecord(id, { id: rbac.user.id, role: rbac.user.role });

    await logSecurityAudit({
      actorEmail: rbac.user.email,
      actorRole: rbac.user.role,
      action: 'SELLER_PRODUCT_DELETED',
      details: `Deleted product ID '${id}'.`,
      status: 'success',
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    const msg = (error as Error).message;
    if (msg === 'FORBIDDEN_VENDOR_SCOPE') {
      return NextResponse.json(
        { success: false, error: 'Forbidden: You cannot delete another seller product.' },
        { status: 403 }
      );
    }
    return NextResponse.json({ success: false, error: msg || 'Failed to delete product' }, { status: 400 });
  }
}
