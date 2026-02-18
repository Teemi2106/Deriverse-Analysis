'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, BarChart2, BookOpen, ShieldAlert, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/analytics', label: 'Analytics', icon: BarChart2 },
  { href: '/journal', label: 'Journal', icon: BookOpen },
  { href: '/risk', label: 'Risk Mgmt', icon: ShieldAlert },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 h-screen bg-bg-primary border-r border-white/5 flex flex-col fixed left-0 top-0 z-20 hidden md:flex">
      {/* Logo Area */}
      <div className="h-14 flex items-center px-6 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-accent-purple/20 flex items-center justify-center">
            <BarChart2 className="w-5 h-5 text-accent-purple" />
          </div>
          <span className="font-bold text-lg tracking-tight">Deriverse</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        <div className="text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-4 px-2 mt-2">
          Platform
        </div>
        
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group",
                isActive 
                  ? "bg-accent-purple text-white shadow-lg shadow-accent-purple/20" 
                  : "text-text-secondary hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon className={cn("w-5 h-5 transition-colors", isActive ? "text-white" : "text-text-tertiary group-hover:text-white")} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer / User Area */}
      <div className="p-4 border-t border-white/5">
        <div className="bg-bg-secondary rounded-xl p-4 border border-white/5">
          <h4 className="text-sm font-semibold text-white mb-1">Pro Plan</h4>
          <p className="text-xs text-text-tertiary mb-3">Your analytics are syncing in real-time.</p>
          <div className="h-1.5 w-full bg-bg-tertiary rounded-full overflow-hidden">
            <div className="h-full w-3/4 bg-accent-cyan rounded-full"></div>
          </div>
        </div>
      </div>
    </aside>
  );
}
