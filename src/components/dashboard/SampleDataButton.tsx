'use client';

import { useState } from 'react';
import { Database, Loader2, Check } from 'lucide-react';
import { db } from '@/lib/db';
import { SAMPLE_TRADES } from '@/lib/sampleData';
import { useAnalyticsStore } from '@/store/useAnalyticsStore';
import { AppTrade } from '@/lib/types';
import Decimal from 'decimal.js';

export function SampleDataButton() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { setTrades } = useAnalyticsStore();

  const loadData = async () => {
    setLoading(true);
    try {
      // Clear existing demo trades first if needed, or just append
      // For now, we'll just add them
      
      const tradeIds = await db.trades.bulkAdd(SAMPLE_TRADES as any);
      
      // Reload from DB to get IDs and consistent format
      const allTrades = await db.trades.toArray();
      
      // Convert to AppTrade (with Decimals)
      const appTrades: AppTrade[] = allTrades.map(t => ({
        ...t,
        entryPrice: new Decimal(t.entryPrice),
        exitPrice: t.exitPrice ? new Decimal(t.exitPrice) : undefined,
        quantity: new Decimal(t.quantity),
        fees: new Decimal(t.fees),
        id: t.id // Ensure ID is present
      } as AppTrade));

      setTrades(appTrades);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Failed to load sample data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={loadData}
      disabled={loading || success}
      className={`
        flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all
        ${success 
          ? 'bg-status-success/10 text-status-success border border-status-success/20' 
          : 'bg-bg-tertiary text-text-primary hover:bg-bg-input border border-white/5'
        }
      `}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : success ? (
        <Check className="w-4 h-4" />
      ) : (
        <Database className="w-4 h-4 text-accent-cyan" />
      )}
      {success ? 'Data Loaded' : 'Load Sample Data'}
    </button>
  );
}
