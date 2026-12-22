import { atom, computed } from 'nanostores';

import type { MarketRow } from './market-rows';

/**
 * What core would only install over with `force`: a market row, or the jars of one pick it refused.
 * ? The files themselves rather than their names: the question is answered by sending them again,
 * and nothing but the operator's pick holds them.
 */
export type ForceInstallTarget =
  | { kind: 'market'; row: MarketRow }
  | { kind: 'upload'; files: readonly File[] };

// ! A queue, not one payload: market installs run independently per row, so a second refusal can
// ! arrive while the first question is open. Replacing it would lose the first install, or hand the
// ! yes to an application the operator did not read about.
const $queue = atom<readonly ForceInstallTarget[]>([]);

/** What the force question is about, or nothing while it is closed. The next waits behind it. */
export const $forceInstallTarget = computed($queue, (queue) => queue[0]);

export function openForceInstallConfirm(target: ForceInstallTarget): void {
  $queue.set([...$queue.get(), target]);
}

/** Answers the question on show, yes or no: the next one, if any, takes its place. */
export function closeForceInstallConfirm(): void {
  const queue = $queue.get();

  if (queue.length > 0) {
    $queue.set(queue.slice(1));
  }
}
