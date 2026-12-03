import { auth } from '@clerk/nextjs/server';

import { DEMO_STORE_ID } from '@/lib/demo';
import type { Store } from '@/lib/generated/prisma/client';
import prismadb from '@/lib/prismadb';

export interface StoreAccess {
  store: Store;
  userId: string | null;
  /** True when a visitor is looking at the public demo store they don't own. */
  readOnly: boolean;
}

/** Who may see this store: its owner with full access, or anyone read-only when it is the demo store. */
export async function getStoreAccess(storeId: string): Promise<StoreAccess | null> {
  const { userId } = await auth();
  const store = await prismadb.store.findUnique({ where: { id: storeId } });
  if (!store) return null;
  if (userId && store.userId === userId) return { store, userId, readOnly: false };
  if (store.id === DEMO_STORE_ID) return { store, userId: userId ?? null, readOnly: true };
  return null;
}
