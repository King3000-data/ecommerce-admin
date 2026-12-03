import Image from 'next/image';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { ArrowRight, CreditCard, DollarSign, Package, Receipt, TrendingUp } from 'lucide-react';

import { CategoryChart, OrdersChart, RevenueChart } from '@/components/dashboard/charts';
import { StatCard } from '@/components/dashboard/stat-card';
import { Badge } from '@/components/ui/badge';
import type { DashboardData } from '@/lib/analytics';
import { formatter } from '@/lib/utils';

function Panel({
  title,
  description,
  action,
  children,
  className = '',
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl border bg-card p-5 shadow-xs ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-semibold">{title}</h2>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function DashboardView({ data, storeId }: { data: DashboardData; storeId: string }) {
  const best = data.months.reduce((a, b) => (b.revenue > a.revenue ? b : a), data.months[0]);
  const maxProductRevenue = Math.max(1, ...data.topProducts.map((p) => p.revenue));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">Overview</h1>
        <p className="text-muted-foreground">How the store is doing, from paid orders in the database.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard title="Total revenue" value={formatter.format(data.revenue)} icon={DollarSign} trend={data.trend.revenue} hint="last 30 days vs prior 30" />
        <StatCard title="Paid orders" value={data.orders.toLocaleString()} icon={CreditCard} trend={data.trend.orders} hint="last 30 days vs prior 30" />
        <StatCard title="Average order" value={formatter.format(data.averageOrder)} icon={Receipt} trend={data.trend.averageOrder} hint="last 30 days vs prior 30" />
        <StatCard
          title="Active products"
          value={data.activeProducts.toLocaleString()}
          icon={Package}
          hint={data.pendingOrders ? `${data.pendingOrders} unpaid checkout${data.pendingOrders === 1 ? '' : 's'}` : 'all checkouts paid'}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          title="Revenue"
          description="Last 12 months"
          className="lg:col-span-2"
          action={
            best && best.revenue > 0 ? (
              <span className="hidden items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary sm:inline-flex">
                <TrendingUp className="h-3.5 w-3.5" /> Best month: {best.label}
              </span>
            ) : null
          }
        >
          <RevenueChart data={data.months} />
        </Panel>
        <Panel title="Sales by category" description="Share of all-time revenue">
          <CategoryChart data={data.categories} />
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Orders per month" description="Paid orders, last 12 months">
          <OrdersChart data={data.months} />
        </Panel>
        <Panel
          title="Top products"
          description="By revenue"
          action={
            <Link href={`/${storeId}/products`} className="text-sm font-medium text-primary hover:underline">
              All products
            </Link>
          }
        >
          {data.topProducts.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">No sales yet.</p>
          ) : (
            <ul className="space-y-4">
              {data.topProducts.map((p, i) => (
                <li key={p.id} className="flex items-center gap-3">
                  <span className="w-4 text-sm text-muted-foreground tabular-nums">{i + 1}</span>
                  <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {p.imageUrl && <Image src={p.imageUrl} alt="" fill sizes="40px" className="object-cover" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2 text-sm">
                      <Link href={`/${storeId}/products/${p.id}`} className="truncate font-medium hover:underline">
                        {p.name}
                      </Link>
                      <span className="font-medium tabular-nums">{formatter.format(p.revenue)}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${(p.revenue / maxProductRevenue) * 100}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{p.units} sold</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel
          title="Recent orders"
          action={
            <Link href={`/${storeId}/orders`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          {data.recentOrders.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">No orders yet.</p>
          ) : (
            <ul className="divide-y">
              {data.recentOrders.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      #{o.id.slice(0, 8)} <span className="font-normal text-muted-foreground">· {o.items} item{o.items === 1 ? '' : 's'}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(o.createdAt), { addSuffix: true })}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold tabular-nums">{formatter.format(o.total)}</p>
                    <Badge variant={o.isPaid ? 'secondary' : 'outline'} className="mt-0.5">
                      {o.isPaid ? 'Paid' : 'Unpaid'}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {data.slowMovers.length > 0 && (
        <Panel title="Needs attention" description="Active products with no sales in the last 90 days">
          <div className="flex flex-wrap gap-3">
            {data.slowMovers.map((p) => (
              <Link
                key={p.id}
                href={`/${storeId}/products/${p.id}`}
                className="flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-sm transition hover:bg-muted"
              >
                <span className="relative h-7 w-7 overflow-hidden rounded-full bg-muted">
                  {p.imageUrl && <Image src={p.imageUrl} alt="" fill sizes="28px" className="object-cover" />}
                </span>
                {p.name}
              </Link>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}
