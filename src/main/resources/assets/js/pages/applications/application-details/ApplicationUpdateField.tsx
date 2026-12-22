import { Tooltip } from '@enonic/ui';
import { useStore } from '@nanostores/preact';

import type { Application } from '../../../entities/application';
import { useMarketApplication } from '../../../entities/market';
import {
  $marketInstalls,
  startMarketUpdate,
  updateBlockLabelKey,
  updateBlockOf,
} from '../../../features/install-applications';
import { formatDate } from '../../../shared/format';
import { useHostFrame } from '../../../shared/host';
import { i18n, useI18n } from '../../../shared/i18n';
import { ProgressButton } from '../../../shared/ui/ProgressButton';
import { DetailsPanel } from '../../../widgets/details-panel/DetailsPanel';

export type ApplicationUpdateFieldProps = {
  application: Application;
  'data-component'?: string;
};

const APPLICATION_UPDATE_FIELD_NAME = 'ApplicationUpdateField';

const TOOLTIP_DELAY = 300;

/**
 * What the market offers over what is installed, with the update a press away — the install dialog
 * says the same thing, but only for someone who already suspected there was something to find.
 */
export function ApplicationUpdateField({
  application,
  'data-component': componentName = APPLICATION_UPDATE_FIELD_NAME,
}: ApplicationUpdateFieldProps) {
  const { marketApplication } = useMarketApplication(application.key);
  const installs = useStore($marketInstalls);
  const { notify } = useHostFrame();

  const updateLabel = useI18n('applications.action.update');
  const updateBlock = updateBlockOf(application);
  // ? The hook runs whether or not there is a block, so the key of the local one stands in: a
  // ? phrase resolved and not rendered.
  const blockLabel = useI18n(updateBlockLabelKey(updateBlock ?? 'local'));

  if (marketApplication?.updateAvailable !== true) {
    return null;
  }

  const { version, versionDate } = marketApplication.latest;
  // ? The progress events behind this reach the store through `InstallApplicationsDialog`, which the
  // ? page mounts whether or not it is open — the panel subscribes to nothing of its own.
  const install = installs[application.key];

  const button = (
    <ProgressButton
      variant="outline"
      label={updateLabel}
      size="sm"
      className="w-40"
      progress={install == null ? undefined : (install.percent ?? 0)}
      disabled={updateBlock !== undefined}
      onClick={() => startMarketUpdate(marketApplication, notify)}
    />
  );

  return (
    <DetailsPanel.Field
      data-component={componentName}
      labelKey="applications.details.updateAvailable"
    >
      <span className="flex flex-col items-start gap-2.5">
        <span>
          {versionDate == null
            ? version
            : i18n('applications.details.updateVersion', version, formatDate(versionDate))}
        </span>

        {updateBlock !== undefined ? (
          <Tooltip value={blockLabel} side="top" delay={TOOLTIP_DELAY} asChild>
            <span className={`inline-flex w-40`}>{button}</span>
          </Tooltip>
        ) : (
          button
        )}
      </span>
    </DetailsPanel.Field>
  );
}

ApplicationUpdateField.displayName = APPLICATION_UPDATE_FIELD_NAME;
