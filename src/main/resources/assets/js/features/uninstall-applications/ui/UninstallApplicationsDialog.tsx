import { ActionDialog, DeleteConfirm, type DeleteTarget } from '@enonic/ui-kit';
import { useStore } from '@nanostores/preact';

import { useHostFrame } from '../../../shared/host';
import { useI18n } from '../../../shared/i18n';
import { runUninstall } from '../model/uninstall-applications';
import { uninstallExpectation, uninstallTargetLabel } from '../model/uninstall-confirmation';
import { $uninstallTargets, closeUninstallDialog } from '../model/uninstall-dialog.store';

export type UninstallApplicationsDialogProps = {
  'data-component'?: string;
};

const UNINSTALL_APPLICATIONS_DIALOG_NAME = 'UninstallApplicationsDialog';

/**
 * Confirms an uninstall before it happens, and closes as it starts: the outcome is a toast per
 * application through this mount's frame, so there is nothing for the dialog to wait for. One
 * application is a click away; several have their count typed back first — and one virtual
 * application its key, listed beside its name: it exists as nodes only, with no jar to reinstall.
 */
export function UninstallApplicationsDialog({
  'data-component': componentName = UNINSTALL_APPLICATIONS_DIALOG_NAME,
}: UninstallApplicationsDialogProps) {
  const targets = useStore($uninstallTargets);
  const { notify } = useHostFrame();

  const count = targets?.length ?? 0;
  const title = useI18n('applications.dialog.uninstall.title');
  const confirmLabel = useI18n('applications.action.uninstall');
  const questionSingle = useI18n('applications.dialog.uninstall.question');
  const questionMultiple = useI18n('applications.dialog.uninstall.questionMultiple', count);
  const codelessNote = useI18n('applications.dialog.uninstall.codeless');

  // A codeless application is nothing but the descriptor and schema the uninstall removes, which XP
  // does with `force` only: the question says so, and the confirmation is what passes the flag.
  // ? The flag goes with the whole request, so a schema modified after its application was installed
  // ? is not asked about separately in a pick that has a codeless application in it: the operator was
  // ? told what exists as nodes only goes, and XP only has such a schema in DEV mode.
  const codeless = (targets ?? []).some((application) => application.codeless);
  const question = count > 1 ? questionMultiple : questionSingle;

  const deleteTargets: DeleteTarget[] = (targets ?? []).map((application) => ({
    key: application.key,
    name: application.key,
    label: uninstallTargetLabel(application),
  }));

  const handleConfirm = (): void => {
    closeUninstallDialog();

    if (targets !== undefined) {
      void runUninstall(targets, notify, { force: codeless });
    }
  };

  return (
    <ActionDialog.Root
      open={targets !== undefined}
      onOpenChange={(next) => {
        if (!next) {
          closeUninstallDialog();
        }
      }}
    >
      <ActionDialog.Portal>
        <ActionDialog.Overlay />
        <DeleteConfirm
          data-component={componentName}
          title={title}
          question={codeless ? `${question} ${codelessNote}` : question}
          targets={deleteTargets}
          expected={uninstallExpectation(targets ?? [])}
          confirmLabel={confirmLabel}
          onConfirm={handleConfirm}
        />
      </ActionDialog.Portal>
    </ActionDialog.Root>
  );
}

UninstallApplicationsDialog.displayName = UNINSTALL_APPLICATIONS_DIALOG_NAME;
