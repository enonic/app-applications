import { ActionDialog } from '@enonic/ui-kit';

import type { ForceInstallTarget } from '../model/force-install-dialog.store';
import { useForceInstallQuestion } from './useForceInstallQuestion';

export type ConfirmForceInstallProps = {
  target: ForceInstallTarget;
  onConfirm: () => void;
  /** Back to the list, not out of the dialog: the operator answered the question, not the dialog. */
  onCancel: () => void;
  /** On the header: the view has no root of its own, it renders into the dialog's content. */
  'data-component'?: string;
};

const CONFIRM_FORCE_INSTALL_NAME = 'ConfirmForceInstall';

/**
 * The install dialog's view of the force question: core refused to install over what exists as
 * nodes only, and asks whether to. The shape of `ConfirmMajorUpdate` — the header and footer belong
 * to the dialog around it, this renders inside its `ActionDialog.Content`.
 */
export function ConfirmForceInstall({
  target,
  onConfirm,
  onCancel,
  'data-component': componentName = CONFIRM_FORCE_INSTALL_NAME,
}: ConfirmForceInstallProps) {
  const { title, description, confirmLabel } = useForceInstallQuestion(target);

  return (
    <>
      <ActionDialog.DefaultHeader
        data-component={componentName}
        title={title}
        description={description}
      />

      <ActionDialog.Footer
        cancelVariant="outline"
        confirmLabel={confirmLabel}
        closeOnConfirm={false}
        closeOnCancel={false}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    </>
  );
}

ConfirmForceInstall.displayName = CONFIRM_FORCE_INSTALL_NAME;
