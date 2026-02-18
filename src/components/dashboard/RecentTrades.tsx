'use client';

import { useAnalyticsStore } from '@/store/useAnalyticsStore';
import { ArrowUpRight, ArrowDownRight, Activity, BookOpen } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';

export function RecentTrades() {
  const { trades } = useAnalyticsStore();

  const sortedTrades = [...trades].sort((a, b) => (b.exitTime || b.entryTime) - (a.exitTime || a.entryTime)).slice(0, 10);

  if (trades.length === 0) {
    return (
      <div className="bg-bg-secondary border border-white/5 rounded-xl p-8 flex flex-col items-center justify-center text-center">
        <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-4">
          <Activity className="w-6 h-6 text-text-tertiary" />
        </div>
        <h3 className="text-white font-medium mb-1">No Trades Found</h3>
        <p className="text-text-tertiary text-sm max-w-xs">
          Connect a wallet with transaction history or load sample data to see the analytics.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-bg-secondary border border-white/5 rounded-xl overflow-hidden shadow-sm">
      <div className="p-6 border-b border-white/5 flex justify-between items-center">
        <h3 className="text-lg font-bold text-white">Recent Trades</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-bg-tertiary text-text-tertiary text-xs uppercase font-semibold">
            <tr>
              <th className="px-6 py-4">Symbol</th>
              <th className="px-6 py-4">Direction</th>
              <th className="px-6 py-4">PnL</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4 text-right">Size</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {sortedTrades.map((trade, i) => {
              const pnl = trade.exitPrice 
                ? (trade.direction === 'long' 
                    ? trade.exitPrice.minus(trade.entryPrice)
                    : trade.entryPrice.minus(trade.exitPrice)
                  ).times(trade.quantity).minus(trade.fees)
                : null;

              const isWin = pnl && pnl.gt(0);
              
              return (
                <tr key={trade.id || i} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 font-medium text-white flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-accent-purple"></div>
                    {trade.symbol}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-bold uppercase
                      ${trade.direction === 'long' ? 'text-status-success bg-status-success/10' : 'text-status-error bg-status-error/10'}
                    `}>
                      {trade.direction === 'long' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                      {trade.direction}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono font-medium">
                    {pnl ? (
                      <span className={isWin ? 'text-status-success' : 'text-status-error'}>
                        {isWin ? '+' : ''}${pnl.toFixed(2)}
                      </span>
                    ) : (
                      <span className="text-text-tertiary">
                        {trade.status === 'open' ? 'Open' : 'N/A'}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-text-secondary text-sm">
                    {format(trade.exitTime || trade.entryTime, 'MMM d, HH:mm')}
                  </td>
                  <td className="px-6 py-4 text-right text-text-secondary text-sm font-mono">
                    {trade.quantity.toString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link 
                      href={`/journal?tradeId=${trade.id}`}
                      className="inline-flex items-center gap-1 text-xs text-accent-purple hover:text-accent-purple/80 font-medium"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Journal
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
