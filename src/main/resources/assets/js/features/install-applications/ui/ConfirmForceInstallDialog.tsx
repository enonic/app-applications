import { DialogPreset } from '@enonic/ui-kit';
import { useStore } from '@nanostores/preact';

import { useHostFrame } from '../../../shared/host';
import { runForceInstall } from '../model/force-install';
import { $forceInstallTarget, closeForceInstallConfirm } from '../model/force-install-dialog.store';
import { $installDialogOpen } from '../model/install-dialog.store';
import { useForceInstallQuestion } from './useForceInstallQuestion';

export type ConfirmForceInstallDialogProps = {
  'data-component'?: string;
};

const CONFIRM_FORCE_INSTALL_DIALOG_NAME = 'ConfirmForceInstallDialog';

/**
 * The force question as a dialog of its own, for an install that answered after the install dialog
 * closed: an upload, which closes it as it starts, or an update started from a details panel. The
 * wording is `useForceInstallQuestion`, which the install dialog's own view asks as well; this only
 * supplies the dialog around it.
 *
 * ? Nothing while the install dialog is open: the question is then a view of that dialog, as the
 * ? major-version one is, rather than a second dialog stacked over it inside the shadow root.
 */
export function ConfirmForceInstallDialog({
  'data-component': componentName = CONFIRM_FORCE_INSTALL_DIALOG_NAME,
}: ConfirmForceInstallDialogProps) {
  const target = useStore($forceInstallTarget);
  const installDialogOpen = useStore($installDialogOpen);
  const { notify } = useHostFrame();
  const { title, description, confirmLabel } = useForceInstallQuestion(target);

  if (target == null || installDialogOpen) {
    return null;
  }

  const handleConfirm = (): void => {
    closeForceInstallConfirm();
    void runForceInstall(target, notify);
  };

  return (
    <DialogPreset.Confirm
      data-component={componentName}
      open
      onOpenChange={(next) => {
        if (!next) {
          closeForceInstallConfirm();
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

ConfirmForceInstallDialog.displayName = CONFIRM_FORCE_INSTALL_DIALOG_NAME;
