import type { Application } from '../../../entities/application';
import { createDialogStore } from '../../../shared/dialog';

const store = createDialogStore<readonly Application[]>();

/**
 * The applications core would only uninstall with `force`, or nothing while the question is closed:
 * their schema was modified after they were installed, which the confirmation before could not
 * know, so the uninstall it started is what asks.
 */
export const $forceUninstallTargets = store.$payload;

export function openForceUninstallConfirm(applications: readonly Application[]): void {
  if (applications.length === 0) {
    return;
  }

  store.open(applications);
}

export function closeForceUninstallConfirm(): void {
  store.close();
}
