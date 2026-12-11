import { createDialogStore } from '../../../shared/dialog';
import type { MarketRow } from './market-rows';

/**
 * What core would only install over with `force`: a market row, or the jars of one pick it refused.
 * ? The files themselves rather than their names: the question is answered by sending them again,
 * and nothing but the operator's pick holds them.
 */
export type ForceInstallTarget =
  | { kind: 'market'; row: MarketRow }
  | { kind: 'upload'; files: readonly File[] };

const store = createDialogStore<ForceInstallTarget>();

/** What the force question is about, or nothing while it is closed. */
export const $forceInstallTarget = store.$payload;

export function openForceInstallConfirm(target: ForceInstallTarget): void {
  store.open(target);
}

export function closeForceInstallConfirm(): void {
  store.close();
}
