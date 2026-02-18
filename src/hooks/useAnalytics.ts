'use client';

import { useEffect, useState, useMemo } from 'react';
import { startOfDay } from 'date-fns';
import { useAnalyticsStore } from '@/store/useAnalyticsStore';
import { db } from '@/lib/db';
import { AnalyticsEngine } from '@/lib/analytics';
import Decimal from 'decimal.js';
import { AppTrade } from '@/lib/types';

export function useAnalytics() {
  const { 
    trades, 
    metrics, 
    filters,
    isLoading, 
    setTrades, 
    setMetrics, 
    setLoading 
  } = useAnalyticsStore();

  const [isInitialized, setIsInitialized] = useState(false);

  const filteredTrades = useMemo(() => {
    let result = [...trades];

    // Filter by Symbol
    if (filters.symbol) {
      result = result.filter(t => 
        t.symbol.toLowerCase().includes(filters.symbol.toLowerCase())
      );
    }

    // Filter by Date Range
    const now = new Date();
    if (filters.dateRange !== 'all') {
      result = result.filter(t => {
        const tradeDate = new Date(t.entryTime);
        if (filters.dateRange === 'today') {
           return tradeDate >= startOfDay(now);
        }
        if (filters.dateRange === 'week') {
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return tradeDate >= weekAgo;
        }
        if (filters.dateRange === 'month') {
          const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
          return tradeDate >= monthAgo;
        }
        if (filters.dateRange === 'year') {
          const yearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
          return tradeDate >= yearAgo;
        }
        return true;
      });
    }

    return result;
  }, [trades, filters]);

  const refreshData = async () => {
    setLoading(true);
    try {
      const dbTrades = await db.trades.toArray();
      const appTrades: AppTrade[] = dbTrades.map(t => ({
        ...t,
        entryPrice: new Decimal(t.entryPrice),
        exitPrice: t.exitPrice ? new Decimal(t.exitPrice) : undefined,
        quantity: new Decimal(t.quantity),
        fees: new Decimal(t.fees),
        id: t.id
      } as AppTrade));

      setTrades(appTrades);
    } catch (error) {
      console.error('Failed to refresh data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isInitialized) {
      refreshData();
      setIsInitialized(true);
    }
  }, [isInitialized]);

  // Recalculate metrics whenever filtered trades change
  useEffect(() => {
    if (filteredTrades.length > 0) {
      const calculatedMetrics = AnalyticsEngine.calculateMetrics(filteredTrades);
      setMetrics(calculatedMetrics);
    } else {
      setMetrics(null);
    }
  }, [filteredTrades, setMetrics]);

  return {
    trades: filteredTrades, // Components see filtered trades
    allTrades: trades,      // Keep original for reference if needed
    metrics,
    isLoading,
    refreshData
  };
}
