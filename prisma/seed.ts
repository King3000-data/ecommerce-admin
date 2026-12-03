/**
 * Seeds one demo store with billboards, categories, sizes, colors, products and paid orders,
 * so the dashboard charts and the storefront have something to show.
 *
 *   DEMO_USER_ID=user_xxx npx prisma db seed
 *
 * DEMO_USER_ID is the Clerk user id of the account that should own the demo store
 * (Clerk dashboard > Users > the user > User ID). Running it again replaces the demo store.
 */
import 'dotenv/config';

import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from '../lib/generated/prisma/client';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const DEMO_STORE = 'Demo Store';
const img = (id: string) => `https://res.cloudinary.com/demo/image/upload/c_fill,w_800,h_800/${id}`;

async function main() {
  const userId = process.env.DEMO_USER_ID;
  if (!userId) throw new Error('Set DEMO_USER_ID to the Clerk user id that should own the demo store.');

  const old = await prisma.store.findMany({ where: { userId, name: DEMO_STORE }, select: { id: true } });
  for (const { id } of old) {
    await prisma.orderItem.deleteMany({ where: { order: { storeId: id } } });
    await prisma.order.deleteMany({ where: { storeId: id } });
    await prisma.image.deleteMany({ where: { product: { storeId: id } } });
    await prisma.product.deleteMany({ where: { storeId: id } });
    await prisma.category.deleteMany({ where: { storeId: id } });
    await prisma.billboard.deleteMany({ where: { storeId: id } });
    await prisma.size.deleteMany({ where: { storeId: id } });
    await prisma.color.deleteMany({ where: { storeId: id } });
    await prisma.store.delete({ where: { id } });
  }

  const store = await prisma.store.create({ data: { name: DEMO_STORE, userId } });
  const s = { storeId: store.id };

  const [home, gear] = await Promise.all([
    prisma.billboard.create({ data: { ...s, label: 'Everyday essentials', imageUrl: img('kitchen-bar.jpg') } }),
    prisma.billboard.create({ data: { ...s, label: 'Gear for the weekend', imageUrl: img('bike.jpg') } }),
  ]);
  const [shoes, accessories, outdoors] = await Promise.all([
    prisma.category.create({ data: { ...s, name: 'Shoes', billboardId: gear.id } }),
    prisma.category.create({ data: { ...s, name: 'Accessories', billboardId: home.id } }),
    prisma.category.create({ data: { ...s, name: 'Outdoors', billboardId: gear.id } }),
  ]);
  const [small, medium, large] = await Promise.all(
    [['Small', 'S'], ['Medium', 'M'], ['Large', 'L']].map(([name, value]) => prisma.size.create({ data: { ...s, name, value } })),
  );
  const [black, white, blue] = await Promise.all(
    [['Black', '#111111'], ['White', '#f5f5f5'], ['Blue', '#2563eb']].map(([name, value]) => prisma.color.create({ data: { ...s, name, value } })),
  );

  const catalog = [
    { name: 'Trail Runner', price: 89.99, categoryId: shoes.id, sizeId: medium.id, colorId: black.id, image: 'shoes.jpg', isFeatured: true },
    { name: 'City Sneaker', price: 64.5, categoryId: shoes.id, sizeId: large.id, colorId: white.id, image: 'sample.jpg', isFeatured: true },
    { name: 'Canvas Weekender', price: 120, categoryId: accessories.id, sizeId: large.id, colorId: blue.id, image: 'couple.jpg', isFeatured: true },
    { name: 'Travel Mug', price: 18.99, categoryId: accessories.id, sizeId: small.id, colorId: black.id, image: 'kitchen-bar.jpg', isFeatured: false },
    { name: 'Commuter Bike Light', price: 34.95, categoryId: outdoors.id, sizeId: small.id, colorId: white.id, image: 'bike.jpg', isFeatured: false },
    { name: 'Packable Rain Shell', price: 79, categoryId: outdoors.id, sizeId: medium.id, colorId: blue.id, image: 'woman.jpg', isFeatured: true },
  ];
  const products = [];
  for (const { image, ...p } of catalog) {
    products.push(await prisma.product.create({ data: { ...s, ...p, images: { create: [{ url: img(image) }] } } }));
  }

  // A year of paid orders, so the revenue chart has a shape (more in Nov-Dec).
  const now = new Date();
  for (let m = 11; m >= 0; m--) {
    const month = new Date(now.getFullYear(), now.getMonth() - m, 15);
    const count = 3 + ((month.getMonth() * 7) % 5) + (month.getMonth() >= 10 ? 4 : 0);
    for (let i = 0; i < count; i++) {
      const items = products.filter((_, k) => (k + i + m) % 3 === 0).slice(0, 1 + (i % 2));
      await prisma.order.create({
        data: {
          ...s,
          isPaid: true,
          phone: '555-0100',
          address: '100 Demo Street, Austin, TX 78701, US',
          createdAt: month,
          orderItems: { create: items.map((p) => ({ productId: p.id })) },
        },
      });
    }
  }
  console.log(`Seeded "${DEMO_STORE}" (${store.id}) with ${products.length} products.`);
  console.log(`Set NEXT_PUBLIC_API_URL on the storefront to <admin url>/api/${store.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
