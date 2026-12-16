import { type Application, uninstallApplications } from '../../../entities/application';
import type { Notify } from '../../../shared/host';
import { openForceUninstallConfirm } from './force-uninstall-dialog.store';

export type UninstallOptions = {
  /** Remove what exists as nodes only along with the application — the answer to the question. */
  force?: boolean;
};

/**
 * Uninstalls what the operator confirmed. An application core would only uninstall with `force` —
 * its schema was modified after it was installed, which the list does not show — is put to the
 * operator as a second question; a yes runs this again on those applications with the flag.
 */
export async function runUninstall(
  applications: readonly Application[],
  notify: Notify,
  { force = false }: UninstallOptions = {},
): Promise<void> {
  const refused = await uninstallApplications(applications, notify, { force });

  if (refused.length > 0) {
    openForceUninstallConfirm(refused);
  }
}

/** What the question names: the display names, as the toasts name them. */
export function forceUninstallTargetName(applications: readonly Application[]): string {
  return applications.map(({ displayName }) => displayName).join(', ');
}
