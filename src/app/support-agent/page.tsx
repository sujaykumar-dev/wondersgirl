import React from 'react';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/rbac';
import { SupportAgentDashboardClient } from '@/components/support/SupportAgentDashboardClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Support Desk — Wonders Girl Care',
  description: 'Customer grievance & complaint management portal for Support Executives.',
};

export default async function SupportAgentPage() {
  const authCheck = await requireRole(['support_agent', 'super_admin']);

  if (!authCheck.authorized || !authCheck.user) {
    redirect('/account/login');
  }

  return (
    <SupportAgentDashboardClient
      agent={{
        name: authCheck.user.name,
        email: authCheck.user.email,
        role: authCheck.user.role,
      }}
    />
  );
}
