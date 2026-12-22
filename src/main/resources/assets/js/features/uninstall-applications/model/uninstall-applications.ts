import { type Application, uninstallApplications } from '../../../entities/application';
import type { Notify } from '../../../shared/host';
import { openForceUninstallConfirm } from './force-uninstall-dialog.store';

export type UninstallOptions = {
  /**
   * Remove a schema modified after its application was installed along with the application — the
   * answer to the second question. A codeless application goes with `force` whatever this says.
   */
  force?: boolean;
};

/**
 * Uninstalls what the operator confirmed. A codeless application is nothing but the descriptor and
 * schema the uninstall removes, which core does with `force` only: the confirmation is what passes
 * the flag. An application with a bundle core would only uninstall with `force` — its schema was
 * modified after it was installed, which the list does not show — is put to the operator as a second
 * question; a yes runs this again on those applications with the flag.
 *
 * ! Two requests, not one: the flag goes with the whole request, so the codeless applications sent
 * ! together with the others would carry it onto a modified schema the operator was never asked about.
 */
export async function runUninstall(
  applications: readonly Application[],
  notify: Notify,
  { force = false }: UninstallOptions = {},
): Promise<void> {
  const codeless = applications.filter((application) => application.codeless);
  const withBundle = applications.filter((application) => !application.codeless);

  const refused = [
    ...(await uninstallApplications(codeless, notify, { force: true })),
    ...(await uninstallApplications(withBundle, notify, { force })),
  ];

  if (refused.length > 0) {
    openForceUninstallConfirm(refused);
  }
}

/** What the question names: the display names, as the toasts name them. */
export function forceUninstallTargetName(applications: readonly Application[]): string {
  return applications.map(({ displayName }) => displayName).join(', ');
}
