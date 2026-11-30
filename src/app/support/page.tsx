import React from 'react';
import { getCurrentUser } from '@/lib/auth';
import { CustomerSupportPortalClient } from '@/components/support/CustomerSupportPortalClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Customer Support & Grievance Portal — Wonders Girl',
  description: 'File complaints, track order grievances, request exchanges, and contact our Care team.',
};

export default async function SupportPage() {
  const user = await getCurrentUser();

  return (
    <CustomerSupportPortalClient
      currentUser={
        user
          ? {
              name: user.name,
              email: user.email,
              role: user.role,
            }
          : null
      }
    />
  );
}
