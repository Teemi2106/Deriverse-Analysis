'use client';

import { useMemo } from 'react';
import { useAnalyticsStore } from '@/store/useAnalyticsStore';
import { AnalyticsEngine } from '@/lib/analytics';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { Globe, Sun, Moon } from 'lucide-react';

export function SessionAnalysis() {
  const { trades } = useAnalyticsStore();
  
  const sessions = useMemo(() => AnalyticsEngine.getSessionPerformance(trades), [trades]);
  
  // Find the session data
  const asia = sessions.find(s => s.name === 'Asia');
  const london = sessions.find(s => s.name === 'London');
  const ny = sessions.find(s => s.name === 'NY');

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-white">Session Analysis</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard
          label="Asia (00-08 UTC)"
          value={`$${asia?.pnl.toFixed(0) || '0'}`}
          subValue={`${((asia?.winRate || 0) * 100).toFixed(0)}% Win`}
          icon={Moon}
          color={asia && asia.pnl >= 0 ? 'green' : 'red'}
        />
        <MetricCard
          label="London (08-14 UTC)"
          value={`$${london?.pnl.toFixed(0) || '0'}`}
          subValue={`${((london?.winRate || 0) * 100).toFixed(0)}% Win`}
          icon={Globe}
          color={london && london.pnl >= 0 ? 'green' : 'red'}
        />
        <MetricCard
          label="NY (14-24 UTC)"
          value={`$${ny?.pnl.toFixed(0) || '0'}`}
          subValue={`${((ny?.winRate || 0) * 100).toFixed(0)}% Win`}
          icon={Sun}
          color={ny && ny.pnl >= 0 ? 'green' : 'red'}
        />
      </div>
    </div>
  );
}
