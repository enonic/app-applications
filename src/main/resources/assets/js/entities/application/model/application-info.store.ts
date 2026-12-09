import { map } from 'nanostores';

import { fetchApplicationInfo } from '../api/application-info.api';
import type { ApplicationInfo } from './application.types';

export type ApplicationInfoEntry = {
  status: 'loading' | 'ready' | 'error';
  info?: ApplicationInfo;
  error?: string;
  stale?: boolean;
};

/** One entry per application ever opened, kept for the session. */
export const $applicationsInfo = map<Record<string, ApplicationInfoEntry | undefined>>({});

// One load per key at a time. An answer lands under the key it was asked for, so a load is never
// cancelled by the details column moving on — only by its entry being cleared.
const pending = new Map<string, AbortController>();

export function ensureApplicationInfo(key: string): void {
  const entry = $applicationsInfo.get()[key];

  // An entry that failed or went stale is treated as a miss, so coming back to the application retries.
  const held = entry != null && entry.status !== 'error' && entry.stale !== true;
  if (held || pending.has(key)) {
    return;
  }

  load(key);
}

/**
 * Marks what an application provides as out of date. An open panel re-reads at once, anything else on
 * its next visit.
 *
 * ! A ready entry is kept, not dropped: a command's own refetch and the hub's event land 300 ms apart,
 * ! and dropping it blanks an open panel between two identical answers.
 */
export function invalidateApplicationInfo(key: string): void {
  const interrupted = pending.has(key);
  pending.get(key)?.abort();
  pending.delete(key);

  const entry = $applicationsInfo.get()[key];
  if (entry == null) {
    return;
  }

  if (entry.status !== 'ready') {
    $applicationsInfo.setKey(key, undefined);
    return;
  }

  // ! A re-read cut short is restarted here: its entry was stale already, so nothing changes for
  // ! `useApplicationInfo` to ask again over.
  if (entry.stale === true && interrupted) {
    load(key);
    return;
  }
  $applicationsInfo.setKey(key, { ...entry, stale: true });
}

// *
// * Internal
// *

function load(key: string): void {
  const controller = new AbortController();
  pending.set(key, controller);
  const { signal } = controller;

  // A stale entry stays as it is while re-read, and through a re-read that fails.
  const rereading = $applicationsInfo.get()[key]?.stale === true;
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
