import { ReactNode } from 'react';

import { Sidebar } from './sidebar';
import { Topbar } from './topbar';

interface AppShellProps {
  children: ReactNode;
}

export const AppShell = ({ children }: AppShellProps) => {
  return (
    <div className='flex min-h-screen bg-slate-100'>
      <Sidebar />
      <main className='flex flex-1 flex-col'>
        <Topbar />
        <div className='flex-1 overflow-y-auto p-6'>{children}</div>
      </main>
    </div>
  );
};
