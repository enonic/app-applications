import { Checkbox } from '@enonic/ui';
import { ActionDialog, useActionDialog } from '@enonic/ui-kit';
import { useStore } from '@nanostores/preact';
import { TriangleAlert } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'preact/hooks';
import type { Ref } from 'react';

import { ApplicationIcon } from '../../../entities/application';
import { useHostFrame } from '../../../shared/host';
import { useI18n } from '../../../shared/i18n';
import { ItemLabel } from '../../../shared/ui/ItemLabel';
import { runUninstall } from '../model/uninstall-applications';
import { isVirtualApplication } from '../model/uninstall-confirmation';
import { $uninstallTargets, closeUninstallDialog } from '../model/uninstall-dialog.store';

export type UninstallApplicationsDialogProps = {
  'data-component'?: string;
};

const UNINSTALL_APPLICATIONS_DIALOG_NAME = 'UninstallApplicationsDialog';
const VIRTUAL_MARK_NAME = 'UninstallApplicationsDialog.VirtualMark';
const ACKNOWLEDGE_NAME = 'UninstallApplicationsDialog.Acknowledge';
const ACKNOWLEDGE_LABEL_NAME = 'UninstallApplicationsDialog.AcknowledgeLabel';
const GLYPH = 20;

/**
 * Confirms an uninstall before it happens, and closes as it starts: the outcome is a toast per
 * application through this mount's frame, so there is nothing for the dialog to wait for. The
 * applications are listed as the browse list shows them, icon and name, with the key where the
 * list has the description, in the order of the pick. A virtual application, which exists as nodes
 * only, with no jar to reinstall, so the uninstall takes its schema and data for good, is marked
 * with a warn triangle at the end of its row, and holds the button until the operator ticks that
 * the data goes: the checkbox stands between the body and the footer, outside the body's scroll, so
 * a long pick cannot hide it. The button counts a pick of several, in brackets.
 */
export function UninstallApplicationsDialog({
  'data-component': componentName = UNINSTALL_APPLICATIONS_DIALOG_NAME,
}: UninstallApplicationsDialogProps) {
  const targets = useStore($uninstallTargets);
  const { notify } = useHostFrame();

  const picked = targets ?? [];
  const count = picked.length;
  const virtualCount = picked.filter(isVirtualApplication).length;
  const title = useI18n('applications.dialog.uninstall.title');
  const confirmOne = useI18n('applications.action.uninstall');
  const confirmMultiple = useI18n('applications.dialog.uninstall.confirmMultiple', count);
  const virtualMark = useI18n('applications.dialog.uninstall.virtualMark');
  const acknowledgeOne = useI18n('applications.dialog.uninstall.acknowledgeOne');
  const acknowledgeMany = useI18n('applications.dialog.uninstall.acknowledge', virtualCount);

  // A codeless application is nothing but the descriptor and schema the uninstall removes, which XP
  // does with `force` only: the confirmation is what passes the flag.
  // ? The flag goes with the whole request, so a schema modified after its application was installed
  // ? is not asked about separately in a pick that has a codeless application in it: what exists as
  // ? nodes only goes, and XP only has such a schema in DEV mode.
  const codeless = picked.some((application) => application.codeless);
  const acknowledgeRef = useRef<HTMLInputElement>(null);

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
        <ActionDialog.Content
          data-component={componentName}
          size="medium"
          defaultConfirmEnabled={virtualCount === 0}
          onOpenAutoFocus={(event) => {
            if (virtualCount > 0) {
              event.preventDefault();
              acknowledgeRef.current?.focus();
            }
          }}
        >
          <ActionDialog.DefaultHeader title={title} />
          <ActionDialog.Body>
            {count > 0 && (
              <ul className="flex flex-col gap-4">
                {picked.map((application) => (
                  <li key={application.key} className="flex items-center gap-5">
                    <ItemLabel
                      className="min-w-0 flex-1"
                      icon={<ApplicationIcon icon={application.icon} />}
                      primary={application.displayName}
                      secondary={application.key}
                    />
                    {isVirtualApplication(application) && (
                      <TriangleAlert
                        data-component={VIRTUAL_MARK_NAME}
                        size={GLYPH}
                        strokeWidth={1.5}
                        role="img"
                        aria-label={virtualMark}
                        className="text-warn shrink-0"
                      />
                    )}
                  </li>
                ))}
              </ul>
            )}
          </ActionDialog.Body>
          {virtualCount > 0 && (
            <Acknowledge
              text={virtualCount === 1 ? acknowledgeOne : acknowledgeMany}
              inputRef={acknowledgeRef}
            />
          )}
          <ActionDialog.Footer
            intent="danger"
            cancelVariant="outline"
            confirmLabel={count > 1 ? confirmMultiple : confirmOne}
            onConfirm={handleConfirm}
          />
        </ActionDialog.Content>
      </ActionDialog.Portal>
    </ActionDialog.Root>
  );
}

UninstallApplicationsDialog.displayName = UNINSTALL_APPLICATIONS_DIALOG_NAME;

type AcknowledgeProps = {
  text: string;
  inputRef: Ref<HTMLInputElement>;
};

// The tick is what enables the button, through the dialog's own confirm state, so that Enter on the
// button and the footer's disabled look are the kit's.
// ? The library's checkbox takes its label as a string, and this one carries the warn triangle
// ? before the text: the text is a label of its own, tied to the box by `htmlFor`, so a click on it
// ? ticks the box as the library's label would.
function Acknowledge({ text, inputRef }: AcknowledgeProps) {
  const { setConfirmEnabled } = useActionDialog();
  const [acknowledged, setAcknowledged] = useState(false);
  const inputId = useId();
  const labelId = useId();

  useEffect(() => {
    setConfirmEnabled(acknowledged);
  }, [acknowledged, setConfirmEnabled]);

  return (
    // The box, the triangle and the text line up on the text's first line, each centred in its
    // 24px: the text may wrap, and the box and the triangle stay with its start.
    <div className="flex items-start gap-2.5">
      <Checkbox
        data-component={ACKNOWLEDGE_NAME}
        ref={inputRef}
        id={inputId}
        aria-labelledby={labelId}
        checked={acknowledged}
        onCheckedChange={(checked) => setAcknowledged(checked === true)}
        className="h-6"
      />
      <label
        data-component={ACKNOWLEDGE_LABEL_NAME}
        id={labelId}
        htmlFor={inputId}
        className="flex min-w-0 cursor-pointer items-start gap-2.5 select-none"
      >
        <span className="flex h-6 shrink-0 items-center">
          <TriangleAlert size={GLYPH} strokeWidth={1.5} aria-hidden className="text-warn" />
        </span>
        <span className="leading-6">{text}</span>
      </label>
    </div>
  );
}

Acknowledge.displayName = ACKNOWLEDGE_NAME;
