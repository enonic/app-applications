import { Info } from 'lucide-react';

import type { Application, ApplicationInfoEntry } from '../../../entities/application';
import { useI18n } from '../../../shared/i18n';
import { Notice } from '../../../shared/ui/Notice';
import { DetailsPanel } from '../../../widgets/details-panel/DetailsPanel';
import { ApplicationAdminSection } from './ApplicationAdminSection';
import { ApplicationApisSection } from './ApplicationApisSection';
import { ApplicationDetailsHeader } from './ApplicationDetailsHeader';
import { ApplicationIdProviderSection } from './ApplicationIdProviderSection';
import { ApplicationSchemaSection } from './ApplicationSchemaSection';
import { ApplicationSummarySection } from './ApplicationSummarySection';
import { ApplicationTasksSection } from './ApplicationTasksSection';
import { ApplicationWebAppSection } from './ApplicationWebAppSection';

export type ApplicationDetailsProps = {
  application: Application;
  info: ApplicationInfoEntry;
  'data-component'?: string;
};

const APPLICATION_DETAILS_NAME = 'ApplicationDetails';
const CODELESS_NOTICE_NAME = 'ApplicationCodelessNotice';

export function ApplicationDetails({
  application,
  info,
  'data-component': componentName = APPLICATION_DETAILS_NAME,
}: ApplicationDetailsProps) {
  const infoErrorMessage = useI18n('applications.details.infoError');
  const codelessTitle = useI18n('applications.details.codelessTitle');
  const codelessNote = useI18n('applications.details.codelessNote');
  const { status, info: provided } = info;

  return (
    <DetailsPanel data-component={componentName}>
      <ApplicationDetailsHeader application={application} />

      {/* The header reads 'Installed' for a codeless application with no state to switch to: this
          says why, before the fields, since nothing in them does. */}
      {application.codeless && (
        <Notice data-component={CODELESS_NOTICE_NAME} icon={Info} title={codelessTitle}>
          {codelessNote}
        </Notice>
      )}

      <ApplicationSummarySection application={application} />

      {status === 'loading' && <DetailsPanel.Skeleton />}
      {status === 'error' && <p className="text-error text-sm">{infoErrorMessage}</p>}
      {status === 'ready' && (
        <>
          <ApplicationSchemaSection info={provided} />
          <ApplicationTasksSection info={provided} />
          <ApplicationAdminSection info={provided} />
          <ApplicationApisSection info={provided} />
          <ApplicationWebAppSection info={provided} />
          <ApplicationIdProviderSection info={provided} />
        </>
      )}
    </DetailsPanel>
  );
}

ApplicationDetails.displayName = APPLICATION_DETAILS_NAME;
