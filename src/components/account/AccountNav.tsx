'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Package, Sparkles, LogOut, Store, ShieldCheck, LifeBuoy, Headset } from 'lucide-react';

interface AccountNavProps {
  user: {
    name: string;
    email: string;
    role?: string;
    loyaltyTier: string;
    loyaltyPoints: number;
  };
}

export function AccountNav({ user }: AccountNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const navItems = [
    { label: 'Account Overview', href: '/account', icon: LayoutDashboard },
    { label: 'Order History', href: '/account/orders', icon: Package },
    { label: 'Customer Care & Grievances', href: '/support', icon: LifeBuoy },
    ...(user.role === 'artisan_vendor' || user.role === 'super_admin'
      ? [{ label: 'Seller Hub', href: '/artisan', icon: Store }]
      : []),
    ...(user.role === 'support_agent' || user.role === 'super_admin'
      ? [{ label: 'Support Desk', href: '/support-agent', icon: Headset }]
      : []),
    ...(user.role === 'super_admin'
      ? [{ label: 'Admin Command Center', href: '/admin', icon: ShieldCheck }]
      : []),
  ];

  const handleSignOut = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/account/login');
      router.refresh();
    } catch {
      setLoggingOut(false);
    }
  };

  const initials = user.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'WG';

  return (
    <aside className="w-full lg:w-72 shrink-0 space-y-6">
      {/* Patron Identity Card */}
      <div className="bg-stone-50/90 dark:bg-[#181d19]/90 border border-stone-200/90 dark:border-stone-800/90 rounded-2xl p-6 backdrop-blur-md shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-sage-800 dark:bg-sage-900 text-stone-100 flex items-center justify-center font-serif text-lg font-medium border border-sage-700/50 shadow-inner">
            {initials}
          </div>
          <div className="overflow-hidden">
            <h3 className="font-serif text-lg text-stone-900 dark:text-stone-100 truncate">
              {user.name}
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 truncate font-sans">
              {user.email}
            </p>
            <div className="inline-flex items-center gap-1 mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-amber-100/80 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800">
              <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-400" />
              <span>{user.loyaltyTier}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="bg-stone-50/90 dark:bg-[#181d19]/90 border border-stone-200/90 dark:border-stone-800/90 rounded-2xl p-3 backdrop-blur-md shadow-sm space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium transition-all ${
                isActive
                  ? 'bg-stone-900 dark:bg-stone-100 text-stone-50 dark:text-stone-900 shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100/80 dark:hover:bg-stone-900/60 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <button
          onClick={handleSignOut}
          disabled={loggingOut}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50/80 dark:hover:bg-red-950/30 transition-all text-left"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>{loggingOut ? 'Signing out...' : 'Sign Out'}</span>
        </button>
      </nav>
    </aside>
  );
}
