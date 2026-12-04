import prismadb from '@/lib/prismadb';

export interface MonthPoint {
  key: string;
  label: string;
  revenue: number;
  orders: number;
}

export interface RankedProduct {
  id: string;
  name: string;
  imageUrl?: string;
  units: number;
  revenue: number;
}

export interface CategoryShare {
  name: string;
  revenue: number;
}

export interface RecentOrder {
  id: string;
  createdAt: string;
  total: number;
  items: number;
  isPaid: boolean;
}

export interface DashboardData {
  revenue: number;
  orders: number;
  averageOrder: number;
  activeProducts: number;
  /** Change in the last 30 days against the 30 days before, as a fraction (0.12 = +12%). */
  trend: { revenue: number | null; orders: number | null; averageOrder: number | null };
  months: MonthPoint[];
  topProducts: RankedProduct[];
  categories: CategoryShare[];
  recentOrders: RecentOrder[];
  /** Active products with no paid sales in the last 90 days. */
  slowMovers: RankedProduct[];
  pendingOrders: number;
}

const DAY = 24 * 60 * 60 * 1000;
const change = (now: number, before: number) => (before === 0 ? null : (now - before) / before);

/** Everything the dashboard shows, computed from one read of the store's orders and products. */
export async function getDashboardData(storeId: string): Promise<DashboardData> {
  const [orders, products] = await Promise.all([
    prismadb.order.findMany({
      where: { storeId },
      include: { orderItems: { include: { product: { include: { category: true } } } } },
      orderBy: { createdAt: 'desc' },
    }),
    prismadb.product.findMany({
      where: { storeId, isArchived: false },
      include: { images: { take: 1, orderBy: { createdAt: 'asc' } } },
    }),
  ]);

  const paid = orders.filter((o) => o.isPaid);
  const totalOf = (o: (typeof orders)[number]) => o.orderItems.reduce((sum, i) => sum + i.product.price.toNumber(), 0);

  const now = Date.now();
  const between = (from: number, to: number) => paid.filter((o) => o.createdAt.getTime() > now - from * DAY && o.createdAt.getTime() <= now - to * DAY);
  const last30 = between(30, 0);
  const prev30 = between(60, 30);
  const sum = (list: typeof paid) => list.reduce((s, o) => s + totalOf(o), 0);
  const aov = (list: typeof paid) => (list.length ? sum(list) / list.length : 0);

  // The last 12 months as rolling one-month windows that end today, oldest first,
  // so the newest point is a full month instead of a partial calendar month.
  const today = new Date();
  const edge = (i: number) => new Date(today.getFullYear(), today.getMonth() - 11 + i, today.getDate() + 1);
  const months: (MonthPoint & { start: number; end: number })[] = Array.from({ length: 12 }, (_, i) => {
    const start = edge(i - 1).getTime();
    const end = edge(i).getTime();
    return {
      key: String(i),
      label: new Date(end - DAY).toLocaleString('en-US', { month: 'short' }),
      revenue: 0,
      orders: 0,
      start,
      end,
    };
  });
  const monthOf = (t: number) => months.find((m) => t >= m.start && t < m.end);

  const productStats = new Map<string, RankedProduct>();
  const categoryStats = new Map<string, number>();
  const lastSold = new Map<string, number>();

  for (const order of paid) {
    const month = monthOf(order.createdAt.getTime());
    if (month) {
      month.revenue += totalOf(order);
      month.orders += 1;
    }
    for (const item of order.orderItems) {
      const price = item.product.price.toNumber();
      const stat = productStats.get(item.productId) ?? { id: item.productId, name: item.product.name, units: 0, revenue: 0 };
      stat.units += 1;
      stat.revenue += price;
      productStats.set(item.productId, stat);
      const cat = item.product.category?.name ?? 'Other';
      categoryStats.set(cat, (categoryStats.get(cat) ?? 0) + price);
      lastSold.set(item.productId, Math.max(lastSold.get(item.productId) ?? 0, order.createdAt.getTime()));
    }
  }

  const imageOf = new Map(products.map((p) => [p.id, p.images[0]?.url]));
  const revenue = sum(paid);

  return {
    revenue,
    orders: paid.length,
    averageOrder: paid.length ? revenue / paid.length : 0,
    activeProducts: products.length,
    trend: {
      revenue: change(sum(last30), sum(prev30)),
      orders: change(last30.length, prev30.length),
      averageOrder: change(aov(last30), aov(prev30)),
    },
    months: months.map(({ key, label, revenue, orders }) => ({ key, label, orders, revenue: Math.round(revenue * 100) / 100 })),
    topProducts: [...productStats.values()]
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)
      .map((p) => ({ ...p, imageUrl: imageOf.get(p.id) })),
    categories: [...categoryStats.entries()].map(([name, rev]) => ({ name, revenue: Math.round(rev * 100) / 100 })).sort((a, b) => b.revenue - a.revenue),
    recentOrders: orders.slice(0, 6).map((o) => ({
      id: o.id,
      createdAt: o.createdAt.toISOString(),
      total: totalOf(o),
      items: o.orderItems.length,
      isPaid: o.isPaid,
    })),
    slowMovers: products
      .filter((p) => (lastSold.get(p.id) ?? 0) < now - 90 * DAY)
      .slice(0, 5)
      .map((p) => ({ id: p.id, name: p.name, imageUrl: p.images[0]?.url, units: 0, revenue: 0 })),
    pendingOrders: orders.filter((o) => !o.isPaid).length,
  };
}
