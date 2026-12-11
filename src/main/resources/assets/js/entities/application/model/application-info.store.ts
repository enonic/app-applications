import { map } from 'nanostores';

import { fetchApplicationInfo } from '../api/application-info.api';
import type { ApplicationInfo } from './application.types';

export type ApplicationInfoEntry = {
  status: 'loading' | 'ready' | 'error';
  info?: ApplicationInfo;
  error?: string;
  stale?: number;
};

/** One entry per application ever opened, kept for the session. */
export const $applicationsInfo = map<Record<string, ApplicationInfoEntry | undefined>>({});

// One load per key at a time. An answer lands under its own key, so only invalidating or forgetting
// the entry cancels a load — never the details column moving on.
const pending = new Map<string, AbortController>();

export function ensureApplicationInfo(key: string): void {
  const entry = $applicationsInfo.get()[key];

  // A failed or stale entry is a miss: coming back retries.
  const held = entry != null && entry.status !== 'error' && entry.stale == null;
  if (held || pending.has(key)) {
    return;
  }

  load(key);
}

/**
 * Marks an entry out of date: an open panel re-reads at once, any other on its next visit.
 *
 * ! A ready entry is kept: a command's refetch and the hub's event land 300 ms apart, and dropping it
 * ! blanks an open panel between two identical answers.
 */
export function invalidateApplicationInfo(key: string): void {
  const entry = $applicationsInfo.get()[key];
  if (entry?.status !== 'ready') {
    forgetApplicationInfo(key);
    return;
  }

  cancel(key);

  // ! A count, not a flag: each invalidation must change the entry, or `useApplicationInfo` never
  // ! asks again after a re-read that failed or was cut short.
  $applicationsInfo.setKey(key, { ...entry, stale: (entry.stale ?? 0) + 1 });
}

/** Drops the entry of a key uninstalled or installed anew: it describes another installation. */
export function forgetApplicationInfo(key: string): void {
  cancel(key);
  $applicationsInfo.setKey(key, undefined);
}

// *
// * Internal
// *

function cancel(key: string): void {
  pending.get(key)?.abort();
  pending.delete(key);
}

function load(key: string): void {
  const controller = new AbortController();
  pending.set(key, controller);
  const { signal } = controller;

  // A stale entry stays on screen through its re-read, failed or not.
  const rereading = $applicationsInfo.get()[key]?.stale != null;
  if (!rereading) {
    $applicationsInfo.setKey(key, { status: 'loading' });
  }

  void fetchApplicationInfo(key, signal)
    .match(
      (info) => {
        if (!signal.aborted) {
          $applicationsInfo.setKey(key, { status: 'ready', info });
        }
      },
      (error) => {
        if (!signal.aborted && !rereading) {
          $applicationsInfo.setKey(key, { status: 'error', error: error.message });
        }
      },
    )
    .finally(() => {
      if (pending.get(key) === controller) {
        pending.delete(key);
      }
    });
}
