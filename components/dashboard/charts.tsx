'use client';

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { CategoryShare, MonthPoint } from '@/lib/analytics';
import { formatter } from '@/lib/utils';

const axis = { stroke: 'hsl(var(--muted-foreground))', fontSize: 12, tickLine: false, axisLine: false } as const;
const palette = ['--chart-1', '--chart-2', '--chart-3', '--chart-4', '--chart-5'].map((v) => `hsl(var(${v}))`);

interface TipProps {
  active?: boolean;
  label?: string | number;
  payload?: readonly { value?: unknown; name?: unknown; payload?: { name?: string } }[];
  money?: boolean;
}

function ChartTooltip({ active, payload, label, money = true }: TipProps) {
  if (!active || !payload?.length) return null;
  const value = Number(payload[0].value ?? 0);
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-sm shadow-md">
      <p className="text-xs text-muted-foreground">{label ?? payload[0].payload?.name}</p>
      <p className="font-semibold tabular-nums">{money ? formatter.format(value) : value.toLocaleString()}</p>
    </div>
  );
}

export function RevenueChart({ data }: { data: MonthPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data} margin={{ left: 4, right: 8, top: 8 }}>
        <defs>
          <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(var(--chart-1))" stopOpacity={0.35} />
            <stop offset="100%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="4 4" />
        <XAxis dataKey="label" {...axis} />
        <YAxis {...axis} width={56} tickFormatter={(v: number) => `$${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`} />
        <Tooltip content={(props) => <ChartTooltip {...props} />} cursor={{ stroke: 'hsl(var(--border))' }} />
        <Area type="monotone" dataKey="revenue" stroke="hsl(var(--chart-1))" strokeWidth={2.5} fill="url(#revenueFill)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function OrdersChart({ data }: { data: MonthPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ left: -16, right: 8, top: 8 }}>
        <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="4 4" />
        <XAxis dataKey="label" {...axis} />
        <YAxis {...axis} allowDecimals={false} />
        <Tooltip content={(props) => <ChartTooltip {...props} money={false} />} cursor={{ fill: 'hsl(var(--muted))' }} />
        <Bar dataKey="orders" fill="hsl(var(--chart-2))" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function CategoryChart({ data }: { data: CategoryShare[] }) {
  const total = data.reduce((s, d) => s + d.revenue, 0);
  if (total === 0) {
    return <p className="py-16 text-center text-sm text-muted-foreground">No sales yet.</p>;
  }
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row lg:flex-col">
      <div className="relative h-44 w-44 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="revenue" nameKey="name" innerRadius="68%" outerRadius="100%" paddingAngle={2} strokeWidth={0}>
              {data.map((d, i) => (
                <Cell key={d.name} fill={palette[i % palette.length]} />
              ))}
            </Pie>
            <Tooltip content={(props) => <ChartTooltip {...props} />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs text-muted-foreground">Total</span>
          <span className="text-lg font-semibold tabular-nums">{formatter.format(total)}</span>
        </div>
      </div>
      <ul className="w-full space-y-3 text-sm">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: palette[i % palette.length] }} />
            <span className="flex-1">{d.name}</span>
            <span className="tabular-nums">{formatter.format(d.revenue)}</span>
            <span className="w-10 text-right text-muted-foreground tabular-nums">{Math.round((d.revenue / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
