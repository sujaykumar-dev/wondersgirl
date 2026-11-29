import { NextRequest, NextResponse } from 'next/server';
import { requireRole, logSecurityAudit } from '@/lib/rbac';
import { restockVariantRecord } from '@/lib/marketplaceStore';
import { checkRateLimit, createRateLimitResponse, RateLimiters } from '@/lib/rateLimiter';
import { sanitizeMultiline } from '@/lib/sanitizer';

export async function POST(request: NextRequest) {
  try {
    const rateCheck = await checkRateLimit(request, RateLimiters.artisan);
    if (!rateCheck.success) {
      return createRateLimitResponse(rateCheck);
    }

    // 1. Enforce RBAC: Only artisan_vendor or super_admin
    const rbacResult = await requireRole(['artisan_vendor', 'super_admin']);
    if (!rbacResult.authorized || !rbacResult.user) {
      return NextResponse.json(
        { success: false, error: rbacResult.error },
        { status: rbacResult.statusCode || 403 }
      );
    }

    const body = await request.json();
    const { productId, variantId, addedHarvestQuantity, terroirHarvestNotes } = body;

    if (!productId || !variantId || addedHarvestQuantity === undefined) {
      return NextResponse.json(
        { success: false, error: 'Product ID, Variant ID, and added quantity are required' },
        { status: 400 }
      );
    }

    try {
      const result = restockVariantRecord(productId, variantId, Number(addedHarvestQuantity), {
        id: rbacResult.user.id,
        role: rbacResult.user.role,
      });

      await logSecurityAudit({
        actorEmail: rbacResult.user.email,
        actorRole: rbacResult.user.role,
        action: 'INVENTORY_RESTOCK_SUCCESS',
        details: `Updated stock for ${result.product.title} (${result.variant.sku}). Quantity: ${result.previousQty} -> ${result.newQty}. Notes: "${terroirHarvestNotes || 'Routine restock'}"`,
        status: 'success',
      });

      return NextResponse.json({
        success: true,
        productId: result.product.id,
        productTitle: result.product.title,
        variantSku: result.variant.sku,
        previousQuantity: result.previousQty,
        newQuantity: result.newQty,
        terroirHarvestNotes,
        message: `Successfully restocked ${result.product.title}. New inventory: ${result.newQty} units.`,
      });
    } catch (err) {
      const msg = (err as Error).message;
      if (msg === 'FORBIDDEN_VENDOR_SCOPE') {
        await logSecurityAudit({
          actorEmail: rbacResult.user.email,
          actorRole: rbacResult.user.role,
          action: 'CROSS_VENDOR_MODIFICATION_BLOCKED',
          details: `Seller '${rbacResult.user.id}' attempted to modify product '${productId}' belonging to another seller.`,
          status: 'blocked',
        });
        return NextResponse.json(
          {
            success: false,
            error: 'Security Violation: You are not authorized to modify products from another seller.',
          },
          { status: 403 }
        );
      }
      return NextResponse.json({ success: false, error: msg }, { status: 404 });
    }
  } catch (error) {
    console.error('[Artisan Restock API Error]', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error while processing restock' },
      { status: 500 }
    );
  }
}
