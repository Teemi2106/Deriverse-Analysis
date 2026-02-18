'use client';

import { Search, Calendar, X } from 'lucide-react';
import { useAnalyticsStore } from '@/store/useAnalyticsStore';
import { useMemo } from 'react';

export function GlobalFilter() {
  const { filters, setFilters } = useAnalyticsStore();
  
  return (
    <div className="flex flex-wrap items-center gap-3 mb-6">
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
        <input 
          type="text" 
          placeholder="Filter by Symbol..." 
          value={filters.symbol}
          onChange={(e) => setFilters({ symbol: e.target.value })}
          className="w-full h-10 pl-10 pr-4 bg-bg-secondary rounded-lg border border-white/5 text-sm text-text-primary focus:outline-none focus:border-accent-purple transition-all"
        />
      </div>
      
      <div className="flex items-center gap-2 px-3 h-10 bg-bg-secondary rounded-lg border border-white/5">
        <Calendar className="w-4 h-4 text-text-tertiary" />
        <select 
          value={filters.dateRange}
          onChange={(e) => setFilters({ dateRange: e.target.value as any })}
          className="bg-transparent text-sm text-text-primary focus:outline-none border-none cursor-pointer"
        >
          <option value="all">All Time</option>
          <option value="today">Today</option>
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="year">This Year</option>
        </select>
      </div>

      <button 
        onClick={() => setFilters({ symbol: '', dateRange: 'all' })}
        className="flex items-center gap-2 px-4 h-10 bg-white/5 hover:bg-white/10 text-white text-sm rounded-lg transition-colors border border-white/5"
      >
        <X className="w-4 h-4" />
        Clear Filters
      </button>
    </div>
  );
}
