'use client';

import { useAnalyticsStore } from '@/store/useAnalyticsStore';
import { AnalyticsEngine } from '@/lib/analytics';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useMemo } from 'react';
import { AIInsightTooltip } from '@/components/common/AIInsightTooltip';

export function OrderTypeAnalysis() {
  const { trades } = useAnalyticsStore();
  const data = useMemo(() => AnalyticsEngine.getOrderTypePerformance(trades), [trades]);

  if (data.length === 0) return null;

  return (
    <div className="bg-bg-secondary border border-white/5 rounded-xl p-6 relative group">
      <AIInsightTooltip componentName="Order Type Performance" data={data} />
      <h3 className="text-lg font-bold text-white mb-6">Order Type Performance</h3>
      
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 20, right: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={true} vertical={false} />
            <XAxis type="number" hide />
            <YAxis 
              dataKey="type" 
              type="category" 
              stroke="#94a3b8" 
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip 
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
              contentStyle={{ backgroundColor: '#16161a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
              itemStyle={{ color: '#fff' }}
              formatter={(value: any) => [`$${parseFloat(value).toFixed(2)}`, 'Net PnL']}
            />
            <Bar dataKey="pnl" radius={[0, 4, 4, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.pnl >= 0 ? '#34d399' : '#f87171'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-6 space-y-2">
        {data.map((item) => (
          <div key={item.type} className="flex items-center justify-between p-2 rounded hover:bg-white/5 transition-colors text-sm">
            <span className="text-text-primary capitalize">{item.type}</span>
            <div className="flex items-center gap-4 text-xs">
              <span className="text-text-tertiary">{item.total} trades</span>
              <span className={item.pnl >= 0 ? 'text-status-success' : 'text-status-error'}>
                ${item.pnl.toFixed(2)}
              </span>
              <span className="text-text-tertiary w-12 text-right">
                {(item.winRate * 100).toFixed(0)}% WR
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
