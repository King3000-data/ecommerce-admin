import Link from 'next/link';
import { ArrowRight, BarChart3, CreditCard, Database, Eye, Layers } from 'lucide-react';

import { Brand } from '@/components/brand';
import { DEMO_STORE_ID } from '@/lib/demo';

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
            A portfolio project built with Next.js 16, Prisma, Postgres, Clerk and Stripe. Explore the demo store without an account, or sign up to
            create your own and try every feature.
          </p>
          {DEMO_STORE_ID && (
            <Link
              href={`/${DEMO_STORE_ID}`}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary-foreground px-4 py-2.5 text-sm font-semibold text-primary transition hover:opacity-90"
            >
              <Eye className="h-4 w-4" /> Explore the live demo <ArrowRight className="h-4 w-4" />
            </Link>
          )}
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
      <div className="flex flex-col items-center justify-center gap-6 p-6">
        {DEMO_STORE_ID && (
          <Link
            href={`/${DEMO_STORE_ID}`}
            className="flex w-full max-w-sm items-center gap-3 rounded-xl border bg-card p-4 text-sm shadow-xs transition hover:bg-muted lg:hidden"
          >
            <Eye className="h-5 w-5 shrink-0 text-primary" />
            <span className="flex-1">
              <span className="block font-semibold">Just looking?</span>
              <span className="text-muted-foreground">Explore the demo store without an account.</span>
            </span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
        {children}
      </div>
    </div>
  );
}
