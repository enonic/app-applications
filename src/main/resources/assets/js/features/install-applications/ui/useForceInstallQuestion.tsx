import { useI18n } from '../../../shared/i18n';
import { forceInstallTargetName } from '../model/force-install';
import type { ForceInstallTarget } from '../model/force-install-dialog.store';

export type ForceInstallQuestion = {
  title: string;
  description: string;
  confirmLabel: string;
};

/**
 * What is asked before installing over what exists as nodes only — a codeless application, or a
 * schema modified after it was installed — worded once for both places that ask it: the install
 * dialog's own view and the dialog that stands in for it while it is closed. No target reads as empty
 * text, for a dialog that is closed.
 */
export function useForceInstallQuestion(
  target: ForceInstallTarget | undefined,
): ForceInstallQuestion {
  const name = target == null ? '' : forceInstallTargetName(target);
  const title = useI18n('applications.dialog.forceInstall.title', name);
  const description = useI18n('applications.dialog.forceInstall.question', name);
  const confirmLabel = useI18n(
    target?.kind === 'market' && target.row.status === 'update'
      ? 'applications.dialog.install.update'
      : 'applications.dialog.install.install',
  );

  return { title, description, confirmLabel };
}
