import { ArrowDownRight, ArrowUpRight, type LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  /** Fractional change vs the previous period, or null when there is nothing to compare. */
  trend?: number | null;
  hint?: string;
}

export function StatCard({ title, value, icon: Icon, trend, hint }: StatCardProps) {
  const up = (trend ?? 0) >= 0;
  return (
    <div className="relative overflow-hidden rounded-xl border bg-card p-4 shadow-xs transition hover:shadow-md sm:p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <span className="hidden h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary sm:flex">
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">{value}</p>
      <div className="mt-2 flex items-center gap-2 text-xs">
        {trend !== undefined && trend !== null && (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold',
              up ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'bg-red-500/10 text-red-700 dark:text-red-400',
            )}
          >
            {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {Math.abs(trend * 100).toFixed(0)}%
          </span>
        )}
        <span className="hidden text-muted-foreground sm:inline">{hint}</span>
      </div>
    </div>
  );
}
