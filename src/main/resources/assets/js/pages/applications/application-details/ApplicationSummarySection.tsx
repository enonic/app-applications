import { Link } from '@enonic/ui';

import {
  type Application,
  applicationKindLabelKey,
  applicationKindOf,
  hasEditableSchema,
} from '../../../entities/application';
import { isDevMode } from '../../../shared/config';
import { formatDateTime } from '../../../shared/format';
import { useI18n } from '../../../shared/i18n';
import { DetailsPanel } from '../../../widgets/details-panel/DetailsPanel';
import { systemVersionRequirement } from '../model/application-details';
import { ApplicationUpdateField } from './ApplicationUpdateField';

export type ApplicationSummarySectionProps = {
  application: Application;
  'data-component'?: string;
};

const APPLICATION_SUMMARY_SECTION_NAME = 'ApplicationSummarySection';

export function ApplicationSummarySection({
  application,
  'data-component': componentName = APPLICATION_SUMMARY_SECTION_NAME,
}: ApplicationSummarySectionProps) {
  const {
    key,
    description,
    version,
    installedTime,
    modifiedTime,
    systemVersion,
    vendorName,
    vendorUrl,
  } = application;

  const kind = applicationKindOf(application);
  const kindLabel = useI18n(applicationKindLabelKey(kind));
  const editable = hasEditableSchema(kind, isDevMode());
  const vendorLinkLabel = useI18n('applications.details.vendorLink');
  const systemRequired = systemVersionRequirement(systemVersion);

  return (
    <DetailsPanel.Section
      data-component={componentName}
      labelKey="applications.details.application"
    >
      {description !== undefined && (
        <DetailsPanel.Field labelKey="applications.details.info">{description}</DetailsPanel.Field>
      )}

      <DetailsPanel.Field labelKey="applications.details.kind">{kindLabel}</DetailsPanel.Field>

      {version !== undefined && (
        <DetailsPanel.Field labelKey="applications.details.version">{version}</DetailsPanel.Field>
      )}

      {/* ? The install or creation time, and the time a schema, descriptor or icon edit through
          XP's libraries last moved — not the time the bundle was last started, which is all a
          local or a system application has. The second is shown for an application whose schema
          can be edited at all, whether or not it has been: it reads the install time until then. */}
      {installedTime !== undefined && (
        <DetailsPanel.Field labelKey="applications.details.installed">
          {formatDateTime(installedTime)}
        </DetailsPanel.Field>
      )}

      {modifiedTime !== undefined && editable && (
        <DetailsPanel.Field labelKey="applications.details.modified">
          {formatDateTime(modifiedTime)}
        </DetailsPanel.Field>
      )}

      <ApplicationUpdateField application={application} />

      <DetailsPanel.Field labelKey="applications.details.key">{key}</DetailsPanel.Field>

      {vendorName !== undefined && (
        <DetailsPanel.Field labelKey="applications.details.vendor">
          {vendorUrl === undefined ? (
            vendorName
          ) : (
            <span className="inline-flex items-center gap-1">
              {vendorName}
              <Link href={vendorUrl} newTab rightIcon aria-label={vendorLinkLabel} />
            </span>
          )}
        </DetailsPanel.Field>
      )}

      {systemRequired !== undefined && (
        <DetailsPanel.Field labelKey="applications.details.systemRequired">
          {systemRequired}
        </DetailsPanel.Field>
      )}
    </DetailsPanel.Section>
  );
}

ApplicationSummarySection.displayName = APPLICATION_SUMMARY_SECTION_NAME;
