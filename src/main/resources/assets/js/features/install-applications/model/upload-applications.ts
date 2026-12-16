import { uploadApplications } from '../../../entities/application';
import type { Notify } from '../../../shared/host';
import { i18n } from '../../../shared/i18n';
import { openForceInstallConfirm } from './force-install-dialog.store';
import { closeInstallDialog } from './install-dialog.store';
import { partitionJarFiles } from './jar-files';

export type JarUploadOptions = {
  /** Install over what exists as nodes only — the answer to the question the first try raised. */
  force?: boolean;
};

/**
 * Installs the jars the operator picked, saying so for anything that was not one.
 *
 * The dialog closes as soon as there is something to install, because the browse list behind it is
 * where an upload in flight shows — a pick that was all rejected leaves it open to try again.
 *
 * A jar core would only install over with `force` — the application in place is codeless, or its
 * schema was modified after it was installed — is put to the operator as a question; a yes runs
 * this again on those jars with the flag.
 */
export async function runJarUpload(
  files: readonly File[],
  notify: Notify,
  { force = false }: JarUploadOptions = {},
): Promise<void> {
  const { accepted, rejected } = partitionJarFiles(files);

  rejected.forEach((name) => notify('error', i18n('applications.dialog.install.notJar', name)));

  if (accepted.length === 0) {
    return;
  }

  closeInstallDialog();

  const refused = await uploadApplications(accepted, notify, { force });

  if (refused.length > 0) {
    openForceInstallConfirm({ kind: 'upload', files: refused });
  }
}
