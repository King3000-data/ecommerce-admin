/**
 * The public demo store. Anyone can open it without signing in and look around read-only;
 * only its owner can change it. Override with NEXT_PUBLIC_DEMO_STORE_ID, or set it to "off".
 */
const configured = process.env.NEXT_PUBLIC_DEMO_STORE_ID;

export const DEMO_STORE_ID = configured === 'off' ? null : configured || 'ff8d9174-4e15-4d9b-8086-a43bff3ebabc';

export const READ_ONLY_MESSAGE = 'This is a read-only demo, so changes are turned off. Sign up to create your own store.';

export class ReadOnlyError extends Error {
  constructor() {
    super(READ_ONLY_MESSAGE);
    this.name = 'ReadOnlyError';
  }
}

export const isReadOnlyError = (error: unknown) => error instanceof ReadOnlyError;
