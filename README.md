# Multi-Store E-Commerce Admin

[![CI](https://github.com/King3000-data/ecommerce-admin/actions/workflows/ci.yml/badge.svg)](https://github.com/King3000-data/ecommerce-admin/actions/workflows/ci.yml)
![Next.js 16](https://img.shields.io/badge/Next.js-16-black)
![React 19](https://img.shields.io/badge/React-19-61dafb)
![Prisma 7](https://img.shields.io/badge/Prisma-7-2d3748)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-336791)

An admin dashboard and headless CMS that runs **several online stores from one place**. Each store has its own catalogue, merchandising and orders, and exposes a public REST API that a storefront ([ecommerce-store](https://github.com/King3000-data/ecommerce-store)) reads from. Payments go through Stripe Checkout and a signed webhook.

## Features

- **Multi-store:** one account can create and switch between stores. All data and API routes are scoped per store.
- **Catalogue management:** products with multiple images (Cloudinary uploads), categories, sizes, colours, featured and archived flags, and billboards (hero banners) per category.
- **Sales analytics dashboard:** revenue, paid orders and average order value with 30-day trends, a 12-month revenue area chart, orders per month, sales by category, top products, recent orders, and products with no recent sales (Recharts).
- **Orders:** searchable table with status badges and an order detail view (lines, quantities, totals, address and phone). Stock is archived automatically when an order is paid.
- **Public API per store:** `GET /api/{storeId}/products?categoryId=&colorId=&sizeId=&isFeatured=` and similar routes for categories, billboards, sizes and colours, plus `POST /api/{storeId}/checkout`, which takes `{ items: [{ productId, quantity }] }` (or the older `{ productIds }`).
- **Stripe Checkout and webhook:** the checkout session is created server-side from database prices, never from client input. The webhook verifies Stripe's signature before marking orders paid.
- **Public read-only demo:** anyone can open the demo store at `/{demoStoreId}` without signing in and browse every page. Saving is blocked in the browser and refused by the API, and shopper phone numbers and addresses are hidden. Set `NEXT_PUBLIC_DEMO_STORE_ID` to change which store is public, or `off` to disable it.
- **Auth:** Clerk sign-in, protected dashboard routes, and per-request ownership checks on every write.
- **Responsive app shell:** sidebar navigation with a slide-out menu on phones, a store switcher, and a link to the live storefront.
- **Light and dark themes** with shadcn/ui and Radix components and Tailwind CSS 4.

## Architecture

```
Storefront (ecommerce-store)  ──GET catalogue / POST checkout──►  /api/{storeId}/*   (this app)
                                                                     │
Admin dashboard (Clerk auth) ──server components + route handlers──►  Prisma 7 ──► PostgreSQL
                                                                     │
                     Stripe Checkout ◄── session ──┘        Stripe webhook ──► mark order paid
```

## Security fixes in the 2026 update

- **Cross-store writes:** update and delete routes checked that you owned the store in the URL, but not that the item belonged to that store. Every write is now scoped to `id` and `storeId`.
- **Checkout:** only products from this store that aren't archived can be bought. Prices are rounded to whole cents (19.99 × 100 used to give 1998.9999…).
- **Next.js 13.4 → 16.** Next.js 13.4 had the middleware authorization-bypass advisory (CVE-2025-29927), and this app relies on middleware for auth. Auth now uses Clerk 7's `clerkMiddleware` in `proxy.ts`.

## Tech stack

Next.js 16 (App Router, React Server Components) · React 19 · TypeScript · Prisma 7 with the `pg` driver adapter · PostgreSQL · Clerk 7 · Stripe · Cloudinary · Tailwind CSS 4 · shadcn/ui (Radix) · React Hook Form and Zod 4 · TanStack Table · Recharts 3 · Zustand

## Run locally

```bash
cp .env.example .env          # fill in the keys
npm install                   # also generates the Prisma client
npx prisma migrate deploy     # creates the tables
DEMO_USER_ID=user_... npx prisma db seed   # optional: a demo store with products and a year of orders
npm run dev
```

The seed prints the demo store's id. Point the storefront's `NEXT_PUBLIC_API_URL` at `http://localhost:3000/api/<storeId>`.

## Deploy (Vercel)

1. Import the repo in Vercel and add a Postgres database (Vercel Storage > Neon, free tier). This sets `DATABASE_URL`.
2. Add the Clerk, Cloudinary and Stripe variables from `.env.example`.
3. Set the build command to `prisma migrate deploy && next build`, or run the migration once from your machine.
4. In Stripe, add a webhook to `https://<admin-domain>/api/webhook` for `checkout.session.completed` and copy its signing secret into `STRIPE_WEBHOOK_SECRET`.

## Scripts

| | |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm run lint` | ESLint (flat config, Next.js rules) |
| `npm run typecheck` | `tsc --noEmit` |
| `npx prisma db seed` | Demo store |

## Credits

The core store, category and product structure started from a popular full-stack Next.js course. Multi-store scoping fixes, security hardening, the Postgres migration, demo seeding, the 2026 upgrade, the analytics dashboard and app redesign, and CI are my own additions.

**Jared King**: [portfolio](https://portfolio-jk-xi.vercel.app) · [LinkedIn](https://www.linkedin.com/in/jarednking/)
