'use client';

import { useMemo } from 'react';
import { useAnalyticsStore } from '@/store/useAnalyticsStore';
import { AnalyticsEngine } from '@/lib/analytics';

export function SymbolBreakdown() {
  const { trades } = useAnalyticsStore();

  const data = useMemo(() => AnalyticsEngine.getSymbolPerformance(trades), [trades]);

  return (
    <div className="bg-bg-secondary border border-white/5 rounded-xl overflow-hidden shadow-sm">
      <div className="p-6 border-b border-white/5">
        <h3 className="text-lg font-bold text-white">Performance by Symbol</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-bg-tertiary text-text-tertiary text-xs uppercase font-semibold">
            <tr>
              <th className="px-6 py-4">Symbol</th>
              <th className="px-6 py-4 text-right">Total PnL</th>
              <th className="px-6 py-4 text-center">Win Rate</th>
              <th className="px-6 py-4 text-center">Trades</th>
              <th className="px-6 py-4 text-right">Volume</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {data.map((item) => (
              <tr key={item.symbol} className="hover:bg-white/5 transition-colors">
                <td className="px-6 py-4 font-medium text-white">
                  {item.symbol}
                </td>
                <td className={`px-6 py-4 text-right font-mono font-medium ${item.pnl >= 0 ? 'text-status-success' : 'text-status-error'}`}>
                  {item.pnl >= 0 ? '+' : ''}${item.pnl.toFixed(2)}
                </td>
                <td className="px-6 py-4 text-center text-text-secondary">
                  {(item.winRate * 100).toFixed(1)}%
                </td>
                <td className="px-6 py-4 text-center text-text-secondary">
                  {item.total}
                </td>
                <td className="px-6 py-4 text-right text-text-tertiary text-sm">
                  ${(item.volume.toNumber() / 1000).toFixed(1)}k
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
