import { useStore } from '@nanostores/preact';
import { useEffect } from 'preact/hooks';

import {
  $applicationsInfo,
  type ApplicationInfoEntry,
  ensureApplicationInfo,
} from './application-info.store';
import type { ApplicationState } from './application.types';

/**
 * What the application under `key` provides, loaded on first sight and cached after. The store keeps an
 * entry per key and knows nothing about which is on screen, so asking again for a missing or stale entry
 * is what reloads a panel invalidated by a lifecycle event under it.
 */
export function useApplicationInfo(key?: string, state?: ApplicationState): ApplicationInfoEntry {
  const entries = useStore($applicationsInfo);
  const stopped = state === 'STOPPED';
  const entry = key == null || stopped ? undefined : entries[key];
  const missing = key != null && entry === undefined;
  const stale = entry?.stale === true;

  useEffect(() => {
    if (key != null && !stopped) {
      ensureApplicationInfo(key);
    }
  }, [key, stopped, missing, stale]);

  // A stopped application provides nothing: ready, with nothing in it.
  if (key == null || stopped) {
    return { status: 'ready' };
  }

  return entry ?? { status: 'loading' };
}
