import { redirect } from 'next/navigation';

import { Brand } from '@/components/brand';
import Navbar from '@/components/navbar';
import { ReadOnlyBanner, ReadOnlyProvider } from '@/components/read-only';
import { SidebarNav } from '@/components/sidebar-nav';
import StoreSwitcher from '@/components/store-switcher';
import { getStoreAccess } from '@/lib/access';
import prismadb from '@/lib/prismadb';

export default async function DashboardLayout(props: {
  children: React.ReactNode;
  params: Promise<{ storeId: string }>;
}) {
  const params = await props.params;
  const access = await getStoreAccess(params.storeId);

  if (!access) {
    redirect('/');
  }

  const { store, userId, readOnly } = access;
  const owned = userId
    ? await prismadb.store.findMany({ where: { userId }, select: { id: true, name: true }, orderBy: { createdAt: 'asc' } })
    : [];
  const stores = readOnly ? [{ id: store.id, name: store.name }, ...owned] : owned;
  const signedIn = Boolean(userId);

  return (
    <ReadOnlyProvider readOnly={readOnly} storeId={store.id}>
      {readOnly && <ReadOnlyBanner signedIn={signedIn} />}
      <div className="flex min-h-screen bg-muted/40">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 border-r bg-background p-4 lg:flex">
          <div className="px-1 pt-1">
            <Brand />
          </div>
          <StoreSwitcher items={stores} canCreate={signedIn} className="w-full" />
          <div className="flex-1 overflow-y-auto">
            <SidebarNav />
          </div>
          <div className="rounded-xl bg-muted p-3 text-xs text-muted-foreground">
            <p className="font-medium text-foreground">Public API</p>
            <p className="mt-1">The storefront reads this store from /api/{store.id.slice(0, 8)}…. Full routes are listed under Settings.</p>
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <Navbar stores={stores} storeName={store.name} signedIn={signedIn} />
          <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">{props.children}</main>
        </div>
      </div>
    </ReadOnlyProvider>
  );
}
