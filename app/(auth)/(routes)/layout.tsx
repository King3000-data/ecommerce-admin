import { BarChart3, CreditCard, Database, Layers } from 'lucide-react';

import { Brand } from '@/components/brand';

const features = [
  { icon: Layers, title: 'Multi-store catalogue', body: 'Products, categories, sizes, colours and billboards per store, with image uploads.' },
  { icon: BarChart3, title: 'Sales analytics', body: 'Revenue trends, top products, category mix and recent orders.' },
  { icon: Database, title: 'Headless REST API', body: 'Each store exposes a public API that powers a separate storefront.' },
  { icon: CreditCard, title: 'Stripe payments', body: 'Checkout sessions and webhooks mark orders as paid.' },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex">
        <div aria-hidden className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary-foreground/10 blur-3xl" />
        <div className="relative [&_a]:text-primary-foreground [&_a>span]:bg-primary-foreground [&_a>span]:text-primary">
          <Brand />
        </div>
        <div className="relative max-w-md">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight">Run an online store from one dashboard.</h1>
          <p className="mt-3 opacity-80">
            A portfolio project built with Next.js 16, Prisma, Postgres, Clerk and Stripe. Sign up to create your own store and try every feature.
          </p>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2">
            {features.map(({ icon: Icon, title, body }) => (
              <li key={title}>
                <Icon className="h-5 w-5 opacity-90" />
                <p className="mt-2 font-medium">{title}</p>
                <p className="mt-1 text-sm opacity-75">{body}</p>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs opacity-60">Demo data only. Payments run in Stripe test mode.</p>
      </div>
      <div className="flex items-center justify-center p-6">{children}</div>
    </div>
  );
}
