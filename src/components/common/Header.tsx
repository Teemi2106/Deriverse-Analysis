'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Bell, Settings, Database, Menu } from 'lucide-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { useAnalyticsStore } from '@/store/useAnalyticsStore';

export function Header() {
  const { trades, toggleMobileMenu } = useAnalyticsStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="h-14 border-b border-white/5 bg-bg-secondary px-6 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-4 flex-1">
        {/* Mobile menu trigger */}
        <button 
          onClick={toggleMobileMenu}
          className="p-2 -ml-2 text-text-secondary hover:text-white md:hidden transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        
        {/* Search Bar */}
        <div className="relative w-full max-w-md hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
          <input 
            type="text" 
            placeholder="Search trades, dates, symbols..." 
            className="w-full h-9 pl-10 pr-4 bg-bg-input rounded-lg border border-white/5 text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent-purple focus:ring-1 focus:ring-accent-purple transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Data Status Indicator */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-bg-tertiary border border-white/5">
          <Database className="w-3 h-3 text-accent-cyan" />
          <span className="text-xs text-text-secondary font-mono">{trades.length} Trades</span>
        </div>

        <div className="h-6 w-px bg-white/10 mx-1"></div>

        <button className="p-2 text-text-secondary hover:text-accent-purple hover:bg-white/5 rounded-lg transition-colors">
          <Settings className="w-5 h-5" />
        </button>
        {/* User Actions */}
        <div className="flex items-center gap-3">
          <button className="p-2 text-text-tertiary hover:text-white hover:bg-white/5 rounded-lg transition-colors relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-accent-magenta rounded-full border border-bg-secondary"></span>
          </button>
          
          <div className="hidden md:block h-6 w-px bg-white/10 mx-1"></div>
          
          {mounted && (
            <WalletMultiButton className="!bg-accent-purple hover:!bg-accent-purple/90 !rounded-lg !h-10 !px-4 !text-sm !font-medium" />
          )}
        </div>
      </div>
    </header>
  );
}
