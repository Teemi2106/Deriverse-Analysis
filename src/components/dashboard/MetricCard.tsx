import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  label: string;
  value: string;
  subValue?: string;
  icon: LucideIcon;
  trend?: 'up' | 'down' | 'neutral';
  color?: 'purple' | 'green' | 'red' | 'blue';
}

export function MetricCard({ label, value, subValue, icon: Icon, trend, color = 'blue' }: MetricCardProps) {
  const colorStyles = {
    purple: 'text-accent-purple',
    green: 'text-status-success',
    red: 'text-status-error',
    blue: 'text-accent-blue',
  };

  const bgStyles = {
    purple: 'bg-accent-purple/10',
    green: 'bg-status-success/10',
    red: 'bg-status-error/10',
    blue: 'bg-accent-blue/10',
  };

  return (
    <div className="bg-bg-secondary border border-white/5 rounded-xl p-5 shadow-sm hover:border-white/10 transition-colors">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-text-tertiary text-xs font-medium uppercase tracking-wider mb-1">{label}</p>
          <h3 className="text-2xl font-bold text-text-primary tracking-tight">{value}</h3>
        </div>
        <div className={cn("p-2.5 rounded-lg", bgStyles[color])}>
          <Icon className={cn("w-5 h-5", colorStyles[color])} />
        </div>
      </div>
      
      {subValue && (
        <div className="flex items-center gap-2">
          <span className={cn("text-xs font-medium px-1.5 py-0.5 rounded", 
            trend === 'up' ? 'text-status-success bg-status-success/10' : 
            trend === 'down' ? 'text-status-error bg-status-error/10' : 
            'text-text-tertiary bg-white/5'
          )}>
            {subValue}
          </span>
          <span className="text-xs text-text-tertiary">vs last period</span>
        </div>
      )}
    </div>
  );
}
