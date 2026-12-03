'use client';

import axios from 'axios';
import Link from 'next/link';
import { createContext, useContext, useEffect } from 'react';
import { Eye } from 'lucide-react';

import { ReadOnlyError } from '@/lib/demo';

const ReadOnlyContext = createContext(false);

export const useReadOnly = () => useContext(ReadOnlyContext);

const MUTATING = new Set(['post', 'put', 'patch', 'delete']);

/**
 * In the public demo, block every change to this store before it reaches the server
 * (the server refuses them too), so forms can show a friendly message.
 */
export function ReadOnlyProvider({ readOnly, storeId, children }: { readOnly: boolean; storeId: string; children: React.ReactNode }) {
  useEffect(() => {
    if (!readOnly) return;
    const id = axios.interceptors.request.use((config) => {
      if (MUTATING.has((config.method ?? 'get').toLowerCase()) && config.url?.includes(storeId)) {
        return Promise.reject(new ReadOnlyError());
      }
      return config;
    });
    return () => axios.interceptors.request.eject(id);
  }, [readOnly, storeId]);

  return <ReadOnlyContext.Provider value={readOnly}>{children}</ReadOnlyContext.Provider>;
}

export function ReadOnlyBanner({ signedIn }: { signedIn: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-primary px-4 py-2 text-center text-sm text-primary-foreground">
      <span className="inline-flex items-center gap-1.5 font-medium">
        <Eye className="h-4 w-4" /> You&apos;re viewing a read-only demo store.
      </span>
      <span className="opacity-80">Look around freely; saving is turned off.</span>
      {!signedIn && (
        <Link href="/sign-up" className="font-semibold underline underline-offset-4">
          Create your own store
        </Link>
      )}
    </div>
  );
}
