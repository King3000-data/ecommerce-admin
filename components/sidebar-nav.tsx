'use client';

import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import {
  Image as ImageIcon,
  LayoutDashboard,
  Package,
  Palette,
  Ruler,
  Settings,
  ShoppingCart,
  Tags,
} from 'lucide-react';

import { cn } from '@/lib/utils';

const sections = [
  { title: 'Store', items: [
    { path: '', label: 'Overview', icon: LayoutDashboard },
    { path: '/orders', label: 'Orders', icon: ShoppingCart },
  ] },
  { title: 'Catalogue', items: [
    { path: '/products', label: 'Products', icon: Package },
    { path: '/categories', label: 'Categories', icon: Tags },
    { path: '/billboards', label: 'Billboards', icon: ImageIcon },
    { path: '/sizes', label: 'Sizes', icon: Ruler },
    { path: '/colors', label: 'Colors', icon: Palette },
  ] },
  { title: 'Configure', items: [{ path: '/settings', label: 'Settings', icon: Settings }] },
];

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const params = useParams();
  const base = `/${params.storeId}`;

  return (
    <nav className="space-y-6" aria-label="Dashboard">
      {sections.map((section) => (
        <div key={section.title}>
          <p className="px-3 pb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">{section.title}</p>
          <ul className="space-y-0.5">
            {section.items.map(({ path, label, icon: Icon }) => {
              const href = `${base}${path}`;
              const active = path === '' ? pathname === base : pathname === href || pathname.startsWith(`${href}/`);
              return (
                <li key={label}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      active ? 'bg-primary text-primary-foreground shadow-xs' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
