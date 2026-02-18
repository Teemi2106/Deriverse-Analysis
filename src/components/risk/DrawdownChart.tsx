'use client';

import { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAnalyticsStore } from '@/store/useAnalyticsStore';
import { AnalyticsEngine } from '@/lib/analytics';
import { AIInsightTooltip } from '@/components/common/AIInsightTooltip';

export function DrawdownChart() {
  const { trades } = useAnalyticsStore();

  const data = useMemo(() => {
    if (trades.length === 0) return [];
    const equityCurve = AnalyticsEngine.getEquityCurve(trades, 10000); // Assume 10k starting capital for % calc
    let peak = 10000;
    
    return equityCurve.map(point => {
        if (point.equity > peak) peak = point.equity;
        const drawdown = ((peak - point.equity) / peak) * 100;
        return {
            date: point.date,
            drawdown: drawdown > 0 ? -drawdown : 0 // Plot as negative percentage
        };
    });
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
      <AIInsightTooltip componentName="Drawdown Analysis" data={data} />
      <h3 className="text-lg font-bold text-white mb-6">Drawdown Analysis (%)</h3>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorDrawdown" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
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
              tickFormatter={(value) => `${value.toFixed(1)}%`}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1A1A3E', borderColor: '#ffffff10', color: '#fff' }}
              itemStyle={{ color: '#EF4444' }}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={(value: any) => [`${Number(value).toFixed(2)}%`, 'Drawdown']}
            />
            <Area 
              type="stepAfter" 
              dataKey="drawdown" 
              stroke="#EF4444" 
              fillOpacity={1} 
              fill="url(#colorDrawdown)" 
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
