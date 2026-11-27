import { NextRequest, NextResponse } from 'next/server';
import { createMagicLink } from '@/lib/auth';
import { z } from 'zod';

const magicLinkSchema = z.object({
  email: z.string().email('Please provide a valid patron email address'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = magicLinkSchema.safeParse(body);

    if (!result.success) {
      const issue = result.error.issues?.[0];
      return NextResponse.json(
        { success: false, error: issue?.message || 'Invalid email address' },
        { status: 400 }
      );
    }

    const { email } = result.data;
    const { token, url } = await createMagicLink(email);

    return NextResponse.json({
      success: true,
      message: 'Intimate sanctuary access key dispatched to your inbox',
      token,
      previewUrl: url,
    });
  } catch (error) {
    console.error('Magic link dispatch error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to dispatch magic link. Please try again.' },
      { status: 500 }
    );
  }
}
