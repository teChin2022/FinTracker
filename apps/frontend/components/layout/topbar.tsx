'use client';

import { Bell, Search } from 'lucide-react';
import { useState } from 'react';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuthSession } from '@/lib/session';

export const Topbar = () => {
  const [search, setSearch] = useState('');
  const session = useAuthSession();
  const initials = session?.user.email?.slice(0, 2).toUpperCase() ?? 'FT';

  return (
    <header className='flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6'>
      <div className='flex flex-1 items-center gap-3'>
        <div className='relative w-80'>
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder='Search transactions, budgets, or reports...'
            className='pl-9'
          />
          <Search className='absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400' />
        </div>
      </div>
      <div className='flex items-center gap-4'>
        <Button variant='ghost' size='icon' className='relative'>
          <Bell className='h-5 w-5 text-slate-500' />
          <span className='absolute right-1 top-1 inline-flex h-2 w-2 rounded-full bg-emerald-500' />
        </Button>
        <div className='flex items-center gap-3'>
          <Avatar>
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className='hidden text-left text-sm sm:block'>
            <p className='font-semibold text-slate-900'>{session?.user.email ?? 'FinTracker User'}</p>
            <p className='text-xs text-slate-500'>Stay on top of your finances</p>
          </div>
        </div>
      </div>
    </header>
  );
};
