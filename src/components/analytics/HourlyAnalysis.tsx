'use client';

import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useAnalyticsStore } from '@/store/useAnalyticsStore';
import { AnalyticsEngine } from '@/lib/analytics';
import { AIInsightTooltip } from '@/components/common/AIInsightTooltip';

export function HourlyAnalysis() {
  const { trades } = useAnalyticsStore();

  const data = useMemo(() => AnalyticsEngine.getHourlyPerformance(trades), [trades]);

  return (
    <div className="bg-bg-secondary border border-white/5 rounded-xl p-6 shadow-sm relative group">
      <AIInsightTooltip componentName="Hourly Performance" data={data} />
      <h3 className="text-lg font-bold text-white mb-6">Hourly Performance (UTC)</h3>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
            <XAxis 
              dataKey="hour" 
              stroke="#9CA3AF" 
              fontSize={12} 
              tickLine={false}
              axisLine={false}
              tickFormatter={(val) => `${val}:00`}
            />
            <YAxis 
              stroke="#9CA3AF" 
              fontSize={12} 
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `$${value}`}
            />
            <Tooltip 
              cursor={{ fill: '#ffffff05' }}
              contentStyle={{ backgroundColor: '#1A1A3E', borderColor: '#ffffff10', color: '#fff' }}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={(value: any) => [`$${Number(value).toFixed(2)}`, 'PnL']}
            />
            <Bar dataKey="pnl" radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.pnl >= 0 ? '#10B981' : '#EF4444'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
