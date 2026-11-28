import { NextRequest, NextResponse } from 'next/server';
import { requireRole, logSecurityAudit } from '@/lib/rbac';
import { initialProducts } from '@/db/seed';

export async function POST(request: NextRequest) {
  try {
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

    // 2. Find product
    const product = initialProducts.find((p) => p.id === productId);
    if (!product) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    // 3. Strict Vendor Scoping: If user is an artisan_vendor, they can ONLY modify their assigned products
    if (rbacResult.user.role === 'artisan_vendor') {
      if (product.vendorId !== rbacResult.user.id) {
        // Log unauthorized attempt to modify another artisan's inventory
        await logSecurityAudit({
          actorEmail: rbacResult.user.email,
          actorRole: rbacResult.user.role,
          action: 'CROSS_VENDOR_MODIFICATION_BLOCKED',
          details: `Artisan '${rbacResult.user.id}' attempted to modify product '${productId}' assigned to '${product.vendorId}'`,
          status: 'blocked',
        });

        return NextResponse.json(
          {
            success: false,
            error: 'Security Violation: You are not authorized to modify products from another artisan atelier.',
          },
          { status: 403 }
        );
      }
    }

    // 4. Update the variant's quantity and notes
    const variant = product.variants.find((v) => v.id === variantId);
    if (!variant) {
      return NextResponse.json({ success: false, error: 'Variant not found' }, { status: 404 });
    }

    const previousQty = variant.quantityAvailable;
    const newQty = Math.max(0, previousQty + Number(addedHarvestQuantity));
    variant.quantityAvailable = newQty;

    // Log the successful authorized update
    await logSecurityAudit({
      actorEmail: rbacResult.user.email,
      actorRole: rbacResult.user.role,
      action: 'HARVEST_INVENTORY_RESTOCK_SUCCESS',
      details: `Updated harvest batch stock for ${product.title} (${variant.sku}). Quantity: ${previousQty} -> ${newQty}. Notes: "${terroirHarvestNotes || 'Routine harvest restock'}"`,
      status: 'success',
    });

    return NextResponse.json({
      success: true,
      productId: product.id,
      productTitle: product.title,
      variantSku: variant.sku,
      previousQuantity: previousQty,
      newQuantity: newQty,
      terroirHarvestNotes,
      message: `Successfully restocked batch for ${product.title}. New inventory: ${newQty} units.`,
    });
  } catch (error) {
    console.error('[Artisan Harvest API Error]', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error while processing harvest update' },
      { status: 500 }
    );
  }
}
