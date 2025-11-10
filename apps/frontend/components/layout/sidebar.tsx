'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Receipt, Layers, PiggyBank, Settings } from 'lucide-react';

import { cn } from '@/lib/utils';
import { useAuthSession } from '@/lib/session';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/transactions', label: 'Transactions', icon: Receipt },
  { href: '/categories', label: 'Categories', icon: Layers },
  { href: '/budgets', label: 'Budgets', icon: PiggyBank },
  { href: '/profile', label: 'Profile', icon: Settings }
];

export const Sidebar = () => {
  const pathname = usePathname();
  const session = useAuthSession();

  return (
    <aside className='flex h-full w-64 flex-col border-r border-slate-200 bg-white'>
      <div className='flex h-16 items-center gap-2 px-6'>
        <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10 text-brand'>
          <span className='text-xl font-bold'>₣</span>
        </div>
        <div>
          <p className='text-lg font-semibold text-slate-900'>FinTracker</p>
          <p className='text-xs text-slate-500'>Personal Finance Hub</p>
        </div>
      </div>
      <nav className='flex-1 space-y-1 px-4 py-6'>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-brand/10 hover:text-brand',
                active ? 'bg-brand/10 text-brand' : 'text-slate-600'
              )}
            >
              <Icon className='h-4 w-4' />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className='border-t border-slate-200 px-6 py-6 text-sm text-slate-500'>
        <p className='font-semibold text-slate-700'>{session?.user.email ?? 'FinTracker User'}</p>
        <p>Manage your money wisely</p>
      </div>
    </aside>
  );
};
