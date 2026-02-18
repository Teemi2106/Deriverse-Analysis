'use client';

import { useAnalytics } from '@/hooks/useAnalytics';
import { MetricsGrid } from '@/components/dashboard/MetricsGrid';
import { EquityCurve } from '@/components/dashboard/EquityCurve';
import { RecentTrades } from '@/components/dashboard/RecentTrades';
import { GlobalFilter } from '@/components/dashboard/GlobalFilter';
import { DrawdownChart } from '@/components/risk/DrawdownChart';
import { SampleDataButton } from '@/components/dashboard/SampleDataButton';
import { Loader2 } from 'lucide-react';

export default function DashboardPage() {
  const { isLoading, trades } = useAnalytics();

  if (isLoading && trades.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent-purple" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <div className="flex gap-3">
            <SampleDataButton />
             {/* Wallet Connect logic could go here or in Header */}
        </div>
      </div>

      {trades.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-bg-secondary rounded-xl border border-white/5">
            <div className="w-16 h-16 bg-bg-tertiary rounded-full flex items-center justify-center mb-4">
                <Loader2 className="w-8 h-8 text-text-tertiary" /> 
            </div>
          <h2 className="text-xl font-semibold text-white mb-2">No Trades Found</h2>
          <p className="text-text-secondary mb-6 max-w-md text-center">
            Connect your Solana wallet or load sample data to see your analytics.
          </p>
          <SampleDataButton />
        </div>
      ) : (
        <>
          <GlobalFilter />
          <MetricsGrid />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <EquityCurve />
            <DrawdownChart />
          </div>

          <RecentTrades />
        </>
      )}
    </div>
  );
}
