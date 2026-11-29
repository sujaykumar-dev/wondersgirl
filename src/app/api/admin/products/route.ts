import { NextRequest, NextResponse } from 'next/server';
import { requireRole, logSecurityAudit } from '@/lib/rbac';
import {
  getAllProductsList,
  getCategoriesList,
  createProductRecord,
  updateProductRecord,
  deleteProductRecord,
  createCategoryRecord,
  getVendorProfilesList,
} from '@/lib/marketplaceStore';

export async function GET() {
  const rbac = await requireRole(['super_admin']);
  if (!rbac.authorized || !rbac.user) {
    return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.statusCode || 403 });
  }

  return NextResponse.json({
    success: true,
    products: getAllProductsList(),
    categories: getCategoriesList(),
    vendors: getVendorProfilesList(),
  });
}

export async function POST(request: NextRequest) {
  try {
    const rbac = await requireRole(['super_admin']);
    if (!rbac.authorized || !rbac.user) {
      return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.statusCode || 403 });
    }

    const body = await request.json();

    if (body.action === 'create_category') {
      const cat = createCategoryRecord({
        name: body.name,
        slug: body.slug,
        description: body.description,
        imageUrl: body.imageUrl,
      });

      await logSecurityAudit({
        actorEmail: rbac.user.email,
        actorRole: rbac.user.role,
        action: 'ADMIN_CATEGORY_CREATED',
        details: `Created category "${cat.name}" (/collections/${cat.slug}).`,
        status: 'success',
      });

      return NextResponse.json({ success: true, category: cat });
    }

    const product = createProductRecord(body, {
      id: rbac.user.id,
      role: 'super_admin',
    });

    await logSecurityAudit({
      actorEmail: rbac.user.email,
      actorRole: rbac.user.role,
      action: 'ADMIN_PRODUCT_CREATED',
      details: `Admin created & published product "${product.title}" (${product.id}).`,
      status: 'success',
    });

    return NextResponse.json({ success: true, product });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Failed to process product request' },
      { status: 400 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const rbac = await requireRole(['super_admin']);
    if (!rbac.authorized || !rbac.user) {
      return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.statusCode || 403 });
    }

    const body = await request.json();
    if (!body.id) {
      return NextResponse.json({ success: false, error: 'Product ID is required' }, { status: 400 });
    }

    const updated = updateProductRecord(body.id, body, {
      id: rbac.user.id,
      role: 'super_admin',
    });

    const actionType = body.approvalStatus
      ? `ADMIN_PRODUCT_${body.approvalStatus.toUpperCase()}`
      : 'ADMIN_PRODUCT_UPDATED';

    await logSecurityAudit({
      actorEmail: rbac.user.email,
      actorRole: rbac.user.role,
      action: actionType,
      details: `Product "${updated.title}" updated by Admin (status: ${updated.approvalStatus}, published: ${updated.isPublished}, featured: ${updated.isFeatured}).`,
      status: 'success',
    });

    return NextResponse.json({ success: true, product: updated });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Failed to update product' },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const rbac = await requireRole(['super_admin']);
    if (!rbac.authorized || !rbac.user) {
      return NextResponse.json({ success: false, error: rbac.error }, { status: rbac.statusCode || 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Product ID is required' }, { status: 400 });
    }

    deleteProductRecord(id, { id: rbac.user.id, role: 'super_admin' });

    await logSecurityAudit({
      actorEmail: rbac.user.email,
      actorRole: rbac.user.role,
      action: 'ADMIN_PRODUCT_DELETED',
      details: `Admin deleted product ID '${id}'.`,
      status: 'success',
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Failed to delete product' },
      { status: 400 }
    );
  }
}
