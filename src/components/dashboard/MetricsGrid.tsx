'use client';

import { DollarSign, TrendingUp, TrendingDown, BarChart2, Activity, Percent, AlertTriangle } from 'lucide-react';
import { useAnalyticsStore } from '@/store/useAnalyticsStore';
import { MetricCard } from './MetricCard';

export function MetricsGrid() {
  const { metrics, trades } = useAnalyticsStore();

  if (!metrics && trades.length === 0) {
    // Show zeroed state if no data
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8 opacity-50">
        <MetricCard label="Total PnL" value="$0.00" icon={DollarSign} color="purple" subValue="0% ROI" />
        <MetricCard label="Win Rate" value="0.0%" icon={Percent} color="purple" subValue="0W / 0L" />
        <MetricCard label="Profit Factor" value="0.00" icon={TrendingUp} color="purple" />
        <MetricCard label="Total Trades" value="0" icon={Activity} color="purple" />
        <MetricCard label="Total Volume" value="$0.0k" icon={BarChart2} color="purple" />
        <MetricCard label="Max Drawdown" value="0.00%" icon={AlertTriangle} color="purple" />
      </div>
    );
  }

  if (!metrics) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
      <MetricCard 
        label="Total PnL" 
        value={`$${metrics.totalPnL.toFixed(2)}`} 
        icon={DollarSign}
        color={metrics.totalPnL.gte(0) ? 'green' : 'red'}
        trend={metrics.totalPnL.gte(0) ? 'up' : 'down'}
        subValue={metrics.roi.toFixed(1) + '% ROI'}
      />
      <MetricCard 
        label="Win Rate" 
        value={`${(metrics.winRate * 100).toFixed(1)}%`} 
        icon={Percent}
        color={metrics.winRate > 0.5 ? 'green' : 'red'}
        subValue={`${metrics.winningTrades}W / ${metrics.losingTrades}L`}
      />
      <MetricCard 
        label="Profit Factor" 
        value={metrics.profitFactor.toFixed(2)} 
        icon={TrendingUp}
        color={metrics.profitFactor > 1.5 ? 'green' : 'red'}
      />
      <MetricCard 
        label="Avg Duration" 
        value={`${(metrics.avgDuration / 3600000).toFixed(1)}h`} 
        icon={Activity}
        color="purple"
      />
      <MetricCard 
        label="Total Fees" 
        value={`$${metrics.totalFees.toFixed(2)}`} 
        icon={AlertTriangle}
        color="red"
      />
      
      {/* Row 2 */}
      <MetricCard 
        label="Max Win" 
        value={`$${metrics.maxWin.toFixed(2)}`} 
        icon={TrendingUp}
        color="green"
      />
      <MetricCard 
        label="Max Loss" 
        value={`$${metrics.maxLoss.toFixed(2)}`} 
        icon={TrendingDown}
        color="red"
      />
      <MetricCard 
        label="Avg Win" 
        value={`$${metrics.avgWin.toFixed(2)}`} 
        icon={TrendingUp}
        color="green"
      />
      <MetricCard 
        label="Avg Loss" 
        value={`$${metrics.avgLoss.toFixed(2)}`} 
        icon={TrendingDown}
        color="red"
      />
      <MetricCard 
        label="Total Volume" 
        value={`$${(metrics.volume.toNumber() / 1000).toFixed(1)}k`} 
        icon={BarChart2}
        color="blue"
      />
    </div>
  );
}
