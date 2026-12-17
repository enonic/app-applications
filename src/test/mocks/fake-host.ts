import { vi } from 'vite-plus/test';

import type { Readable, RoutedHost } from '../../main/resources/assets/js/shared/sections';

/**
 * ! Never calls back on listen, as the contract says and a nanostores atom does not: an atom here
 * ! would hide every bug that reading `get()` before subscribing is what prevents.
 */
export function readable<T>(initial: T): Readable<T> & { set(value: T): void } {
  let current = initial;
  const listeners = new Set<(v: T) => void>();

  return {
    get: () => current,
    set(value: T) {
      current = value;
      for (const listener of listeners) {
        listener(value);
      }
    },
    listen(listener: (v: T) => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export const pathStore = (initial: string): ReturnType<typeof readable<string>> =>
  readable(initial);

/**
 * A stand-in for the object the shell hands to `mount`. Only what a test drives is real; the rest
 * answers plausibly so nothing has to be stubbed twice.
 */
export function fakeHost(overrides: Partial<RoutedHost> = {}): RoutedHost {
  return {
    baseUrl: '/admin/tool/_/admin:extension/com.enonic.xp.app.applications:applications',
    extension: 'com.enonic.xp.app.applications:applications',
    locale: 'en',
    theme: readable<'light' | 'dark'>('light'),
    visible: readable(true),
    path: pathStore('/'),
    navigate: vi.fn(),
    notify: vi.fn(() => () => undefined),
    ...overrides,
  };
}
