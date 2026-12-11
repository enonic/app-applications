import { DialogPreset } from '@enonic/ui-kit';
import { useStore } from '@nanostores/preact';

import { useHostFrame } from '../../../shared/host';
import { useI18n } from '../../../shared/i18n';
import {
  $forceUninstallTargets,
  closeForceUninstallConfirm,
} from '../model/force-uninstall-dialog.store';
import { forceUninstallTargetName, runUninstall } from '../model/uninstall-applications';

export type ConfirmForceUninstallDialogProps = {
  'data-component'?: string;
};

const CONFIRM_FORCE_UNINSTALL_DIALOG_NAME = 'ConfirmForceUninstallDialog';

/**
 * The second question an uninstall may raise, after the confirmation has closed: the schema of the
 * application was modified after it was installed, and only core knows, so the uninstall it refused
 * is what asks. A yes sends the same uninstall again with `force`.
 */
export function ConfirmForceUninstallDialog({
  'data-component': componentName = CONFIRM_FORCE_UNINSTALL_DIALOG_NAME,
}: ConfirmForceUninstallDialogProps) {
  const targets = useStore($forceUninstallTargets);
  const { notify } = useHostFrame();

  // No target reads as empty text, for a dialog that is closed.
  const name = targets == null ? '' : forceUninstallTargetName(targets);
  const title = useI18n('applications.dialog.forceUninstall.title', name);
  const description = useI18n('applications.dialog.forceUninstall.question', name);
  const confirmLabel = useI18n('applications.action.uninstall');

  if (targets == null) {
    return null;
  }

  const handleConfirm = (): void => {
    closeForceUninstallConfirm();
    void runUninstall(targets, notify, { force: true });
  };

  return (
    <DialogPreset.Confirm
      data-component={componentName}
      open
      onOpenChange={(next) => {
        if (!next) {
          closeForceUninstallConfirm();
        }
      }}
      size="medium"
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      onConfirm={handleConfirm}
    />
  );
}

ConfirmForceUninstallDialog.displayName = CONFIRM_FORCE_UNINSTALL_DIALOG_NAME;
