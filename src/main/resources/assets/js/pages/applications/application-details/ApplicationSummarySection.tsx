import { Link } from '@enonic/ui';

import {
  type Application,
  applicationKindLabelKey,
  applicationKindOf,
} from '../../../entities/application';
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
  const { key, description, version, modifiedTime, systemVersion, vendorName, vendorUrl } =
    application;

  const kindLabel = useI18n(applicationKindLabelKey(applicationKindOf(application)));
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

      {/* ? Install or creation time, moved by a schema, descriptor or icon edit through XP's
          libraries — not the time the bundle was last started, which is all a local or a system
          application has. */}
      {modifiedTime !== undefined && (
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
