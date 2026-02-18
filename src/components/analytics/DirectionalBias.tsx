'use client';

import { useAnalyticsStore } from '@/store/useAnalyticsStore';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { AIInsightTooltip } from '@/components/common/AIInsightTooltip';

export function DirectionalBias() {
  const { metrics } = useAnalyticsStore();

  if (!metrics) return null;

  const data = [
    { name: 'Long', value: metrics.longTrades, color: '#34d399' },
    { name: 'Short', value: metrics.shortTrades, color: '#f87171' },
  ];

  const total = metrics.longTrades + metrics.shortTrades;
  const longPct = total > 0 ? (metrics.longTrades / total * 100).toFixed(1) : 0;
  const shortPct = total > 0 ? (metrics.shortTrades / total * 100).toFixed(1) : 0;

  return (
    <div className="bg-bg-secondary border border-white/5 rounded-xl p-6 relative group">
      <AIInsightTooltip componentName="Directional Bias (Long vs Short)" data={{ long: metrics.longTrades, short: metrics.shortTrades, ratio: metrics.longShortRatio }} />
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-white">Directional Bias</h3>
        <div className="text-xs text-text-tertiary font-mono">
          Ratio: {metrics.longShortRatio.toFixed(2)} L/S
        </div>
      </div>

      <div className="h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ backgroundColor: '#16161a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
              itemStyle={{ color: '#fff' }}
            />
            <Legend verticalAlign="bottom" height={36}/>
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-4">
        <div className="p-3 bg-white/5 rounded-lg border border-white/5">
          <p className="text-xs text-text-tertiary mb-1">Long Trades</p>
          <p className="text-lg font-bold text-status-success">{metrics.longTrades} ({longPct}%)</p>
        </div>
        <div className="p-3 bg-white/5 rounded-lg border border-white/5">
          <p className="text-xs text-text-tertiary mb-1">Short Trades</p>
          <p className="text-lg font-bold text-status-error">{metrics.shortTrades} ({shortPct}%)</p>
        </div>
      </div>
    </div>
  );
}
