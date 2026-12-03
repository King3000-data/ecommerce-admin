import Link from 'next/link';
import { UserButton } from '@clerk/nextjs';
import { ExternalLink } from 'lucide-react';

import { MobileNav } from '@/components/mobile-nav';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';

interface NavbarProps {
  stores: { id: string; name: string }[];
  storeName: string;
  signedIn: boolean;
}

/** The top bar: menu button on phones, the current store, a link to the live storefront and account controls. */
const Navbar = ({ stores, storeName, signedIn }: NavbarProps) => {
  const storefront = process.env.FRONTEND_STORE_URL;

  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-2 px-4 sm:px-6 lg:px-8">
        <MobileNav stores={stores} canCreate={signedIn} />
        <p className="truncate font-semibold lg:hidden">{storeName}</p>
        <div className="ml-auto flex items-center gap-2">
          {storefront && (
            <a
              href={storefront}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition hover:bg-muted sm:inline-flex"
            >
              View storefront <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          <ThemeToggle />
          {signedIn ? (
            <UserButton />
          ) : (
            <Button asChild size="sm">
              <Link href="/sign-in">Sign in</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
