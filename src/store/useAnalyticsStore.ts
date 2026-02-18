import { create } from 'zustand';
import { type AppTrade, type PortfolioMetrics } from '@/lib/types';

interface AnalyticsState {
  trades: AppTrade[];
  metrics: PortfolioMetrics | null;
  isLoading: boolean;
  error: string | null;
  
  filters: {
    symbol: string;
    dateRange: 'all' | 'today' | 'week' | 'month' | 'year';
  };
  
  isMobileMenuOpen: boolean;
  
  setTrades: (trades: AppTrade[]) => void;
  setMetrics: (metrics: PortfolioMetrics | null) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  setFilters: (filters: Partial<AnalyticsState['filters']>) => void;
  setMobileMenuOpen: (isOpen: boolean) => void;
  toggleMobileMenu: () => void;
}

export const useAnalyticsStore = create<AnalyticsState>((set) => ({
  trades: [],
  metrics: null,
  isLoading: false,
  error: null,
  filters: {
    symbol: '',
    dateRange: 'all',
  },
  isMobileMenuOpen: false,

  setTrades: (trades) => set({ trades }),
  setMetrics: (metrics) => set({ metrics }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setFilters: (newFilters) => set((state) => ({ 
    filters: { ...state.filters, ...newFilters } 
  })),
  setMobileMenuOpen: (isMobileMenuOpen) => set({ isMobileMenuOpen }),
  toggleMobileMenu: () => set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),
}));
