'use client';

import { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAnalyticsStore } from '@/store/useAnalyticsStore';
import { AnalyticsEngine } from '@/lib/analytics';
import { AIInsightTooltip } from '@/components/common/AIInsightTooltip';

export function EquityCurve() {
  const { trades } = useAnalyticsStore();

  const data = useMemo(() => {
    return AnalyticsEngine.getEquityCurve(trades, 0); // Starting from 0 PnL
  }, [trades]);

  if (trades.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center bg-bg-secondary border border-white/5 rounded-xl text-text-tertiary">
        <p>No trades data available</p>
      </div>
    );
  }

  return (
    <div className="bg-bg-secondary border border-white/5 rounded-xl p-6 shadow-sm relative group">
      <AIInsightTooltip componentName="Equity Curve" data={data} />
      <h3 className="text-lg font-bold text-white mb-6">Equity Curve</h3>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorEquity" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
            <XAxis 
              dataKey="date" 
              stroke="#9CA3AF" 
              fontSize={12} 
              tickLine={false}
              axisLine={false}
              minTickGap={30}
            />
            <YAxis 
              stroke="#9CA3AF" 
              fontSize={12} 
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `$${value}`}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1A1A3E', borderColor: '#ffffff10', color: '#fff' }}
              itemStyle={{ color: '#fff' }}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={(value: any) => [`$${value.toFixed(2)}`, 'Equity']}
            />
            <Area 
              type="monotone" 
              dataKey="equity" 
              stroke="#8B5CF6" 
              fillOpacity={1} 
              fill="url(#colorEquity)" 
              strokeWidth={3}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
