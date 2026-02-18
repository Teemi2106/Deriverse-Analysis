'use client';

import { useAnalytics } from '@/hooks/useAnalytics';
import { AnalyticsEngine } from '@/lib/analytics';
import { DrawdownChart } from '@/components/risk/DrawdownChart';
import { RiskAdvisor } from '@/components/risk/RiskAdvisor';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { useMemo } from 'react';
import { ShieldAlert, TrendingDown, Activity, AlertTriangle } from 'lucide-react';
import { Loader2 } from 'lucide-react';
export default function RiskPage() {
  const { isLoading, trades } = useAnalytics();

  const riskMetrics = useMemo(() => AnalyticsEngine.getRiskMetrics(trades), [trades]);
  const summaryMetrics = useMemo(() => AnalyticsEngine.calculateMetrics(trades), [trades]);

  if (isLoading && trades.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent-purple" />
      </div>
    );
  }

  if (!riskMetrics) {
    return (
        <div className="flex flex-col items-center justify-center py-20">
          <h2 className="text-xl font-semibold text-white mb-2">No Enough Data</h2>
          <p className="text-text-secondary">Load more trading data to see risk analytics.</p>
        </div>
      );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Risk Management</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          label="Max Drawdown" 
          value={`$${riskMetrics.maxDrawdown.toFixed(2)}`} 
          icon={TrendingDown}
          color="red"
        />
        <MetricCard 
          label="Max Consec. Losses" 
          value={riskMetrics.maxConsecutiveLosses.toString()} 
          icon={AlertTriangle}
          color="red"
        />
        <MetricCard 
          label="Sharpe Ratio" 
          value={riskMetrics.sharpeRatio.toFixed(2)} 
          icon={ShieldAlert}
          color={riskMetrics.sharpeRatio > 1 ? 'green' : 'red'}
        />
        <MetricCard 
          label="Volatility (StdDev)" 
          value={`$${riskMetrics.volatility.toFixed(2)}`} 
          icon={Activity}
          color="blue"
        />
      </div>

      <DrawdownChart />

      <RiskAdvisor 
        metrics={{
          maxDrawdown: riskMetrics.maxDrawdown.toNumber(),
          sharpeRatio: riskMetrics.sharpeRatio,
          winRate: summaryMetrics.winRate,
          totalTrades: summaryMetrics.totalTrades,
          profitFactor: summaryMetrics.profitFactor,
          volatility: riskMetrics.volatility
        }} 
      />
      
      <div className="bg-bg-secondary border border-white/5 rounded-xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">Risk Warnings</h3>
        {riskMetrics.maxConsecutiveLosses > 3 ? (
            <div className="flex items-start gap-3 p-4 bg-status-warning/10 rounded-lg text-status-warning border border-status-warning/20">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <div>
                    <p className="font-semibold text-sm">High Consecutive Looses</p>
                    <p className="text-xs opacity-80 mt-1">You have a streak of {riskMetrics.maxConsecutiveLosses} losses. Consider taking a break or reducing position size.</p>
                </div>
            </div>
        ) : (
            <div className="text-sm text-text-secondary">No active risk warnings detected. Good job!</div>
        )}
      </div>
    </div>
  );
}
