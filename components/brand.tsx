import Link from 'next/link';
import { Store } from 'lucide-react';

export function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Store className="h-4 w-4" />
      </span>
      <div>
        Vantrel <em className="font-normal not-italic opacity-60">Admin</em>
      </div>
    </Link>
  );
}
