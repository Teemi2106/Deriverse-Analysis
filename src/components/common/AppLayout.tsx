'use client';

import { Sidebar } from './Sidebar';
import { Header } from './Header';

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex bg-bg-primary min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-0 md:ml-64 transition-all duration-300">
        <Header />
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
