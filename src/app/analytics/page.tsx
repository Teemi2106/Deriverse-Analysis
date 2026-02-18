'use client';

import { useAnalytics } from '@/hooks/useAnalytics';
import { HourlyAnalysis } from '@/components/analytics/HourlyAnalysis';
import { SessionAnalysis } from '@/components/analytics/SessionAnalysis';
import { SymbolBreakdown } from '@/components/analytics/SymbolBreakdown';
import { DirectionalBias } from '@/components/analytics/DirectionalBias';
import { OrderTypeAnalysis } from '@/components/analytics/OrderTypeAnalysis';
import { Loader2 } from 'lucide-react';

export default function AnalyticsPage() {
  const { isLoading, trades } = useAnalytics();

  if (isLoading && trades.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent-purple" />
      </div>
    );
  }

  if (trades.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <h2 className="text-xl font-semibold text-white mb-2">No Trades Found</h2>
        <p className="text-text-secondary">Load data in the Dashboard to see analytics.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Performance Analytics</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SessionAnalysis />
        <DirectionalBias />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HourlyAnalysis />
        <SymbolBreakdown />
      </div>

      <OrderTypeAnalysis />

    </div>
  );
}
