import { useStore } from '@nanostores/preact';
import { useEffect } from 'preact/hooks';

import {
  $applicationsInfo,
  type ApplicationInfoEntry,
  ensureApplicationInfo,
} from './application-info.store';

/**
 * What the application under `key` provides, loaded on first sight and cached after. The store keeps an
 * entry per key and knows nothing about which is on screen, so asking again for a missing entry is what
 * reloads a panel invalidated by a lifecycle event under it.
 *
 * Asked whatever the state: what a stopped application still provides is XP's to say. It serves the
 * resources of an active bundle, and the schema it persisted in nodes on install (XP #12702) whether
 * or not the bundle runs, so a stopped global application keeps its Schemas section while its tasks,
 * tools and apis, which only the bundle ships, are gone until it is started.
 */
export function useApplicationInfo(key?: string): ApplicationInfoEntry {
  const entries = useStore($applicationsInfo);
  const entry = key == null ? undefined : entries[key];
  const missing = key != null && entry === undefined;

  useEffect(() => {
    if (key != null) {
      ensureApplicationInfo(key);
    }
  }, [key, missing]);

  if (key == null) {
    return { status: 'ready' };
  }

  return entry ?? { status: 'loading' };
}
