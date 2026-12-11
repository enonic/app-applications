import { textOf } from '@enonic/ui-kit';
import { useStore } from '@nanostores/preact';
import { LoaderCircle } from 'lucide-react';
import { useMemo } from 'preact/hooks';

import {
  $applications,
  $applicationUploads,
  ApplicationIcon,
  applicationKindLabelKey,
  applicationKindOf,
  ApplicationVersions,
  displayStateOf,
  loadApplications,
} from '../../entities/application';
import { loadMarketApplications, useMarketApplications } from '../../entities/market';
import { ConfirmForceInstallDialog } from '../../features/install-applications/ui/ConfirmForceInstallDialog';
import { ConfirmMajorUpdateDialog } from '../../features/install-applications/ui/ConfirmMajorUpdateDialog';
import { InstallApplicationsDialog } from '../../features/install-applications/ui/InstallApplicationsDialog';
import { ConfirmForceUninstallDialog } from '../../features/uninstall-applications/ui/ConfirmForceUninstallDialog';
import { UninstallApplicationsDialog } from '../../features/uninstall-applications/ui/UninstallApplicationsDialog';
import { useHostFrame, useItemId } from '../../shared/host';
import { i18n, useI18n } from '../../shared/i18n';
import { ProgressBar } from '../../shared/ui/ProgressBar';
import {
  DEFAULT_SORT_DIRECTION,
  sortByDisplayName,
  type SortDirection,
} from '../../widgets/browse-list/browse-sort';
import { BrowseSort, type BrowseSortOption } from '../../widgets/browse-list/BrowseSort';
import { BrowseScreen } from '../../widgets/browse-screen/BrowseScreen';
import { useBrowseSection } from '../../widgets/browse-screen/useBrowseSection';
import { ApplicationsItemPage } from './ApplicationsItemPage';
import { applicationActions } from './model/applications.actions';
import {
  applicationFields,
  filterApplications,
  searchApplications,
  withoutSystem,
} from './model/applications.filter';
import {
  applicationStateLabelKey,
  availableVersions,
  toApplicationRow,
  toUploadRow,
} from './model/applications.rows';
import { applicationsFilter } from './model/filter.store';
import { applicationsSelection } from './model/selection.store';
import { $applicationsSort, setApplicationsSort } from './model/sort.store';
import { $systemShown, setSystemShown } from './model/system.store';
import { useApplicationsScreen } from './model/useApplicationsScreen';
import { SystemApplicationsToggle } from './SystemApplicationsToggle';

const APPLICATIONS_PAGE_NAME = 'ApplicationsPage';

export function ApplicationsPage() {
  useApplicationsScreen();
  const { status, items } = useStore($applications);
  const query = useStore(applicationsFilter.$query);
  const sort = useStore($applicationsSort);
  const systemShown = useStore($systemShown);
  const activeKey = useItemId();
  const { openItem, closeItem, notify } = useHostFrame();
  const { status: marketStatus, items: marketItems } = useMarketApplications();
  const uploads = useStore($applicationUploads);

  const emptyLabel = useI18n('applications.list.empty');
  const uploadingLabel = useI18n('applications.list.uploading');
  const filterPlaceholder = useI18n('applications.filter.placeholder');
  const stateFieldLabel = useI18n('applications.filter.state');
  const startedLabel = useI18n('applications.state.started');
  const stoppedLabel = useI18n('applications.state.stopped');
  const installedLabel = useI18n('applications.state.installed');
  const upgradeFieldLabel = useI18n('applications.filter.upgrade');
  const yesLabel = useI18n('applications.filter.yes');
  const noLabel = useI18n('applications.filter.no');
  const marketFailedLabel = useI18n('applications.filter.marketFailed');
  const sortNameLabel = useI18n('applications.sort.name');
  const sortAscLabel = useI18n('applications.sort.nameAsc');
  const sortDescLabel = useI18n('applications.sort.nameDesc');

  // The frame is one per mount, so the actions built over its `notify` are too.
  const actions = useMemo(() => applicationActions(notify), [notify]);

  const sortOptions = useMemo(
    () => [
      { id: 'asc', label: sortAscLabel, field: sortNameLabel, direction: 'asc' },
      { id: 'desc', label: sortDescLabel, field: sortNameLabel, direction: 'desc' },
    ],
    [],
  ) satisfies readonly BrowseSortOption<SortDirection>[];

  // Empty while the market is loading or unreachable, which leaves every row on its installed
  // version alone — the list never waits on an outbound call.
  const available = useMemo(() => availableVersions(marketItems), [marketItems]);

  // The whole list is loaded, so the text narrows it here rather than on the server. Shared with the
  // field counts below, so the text runs once per render rather than twice. The system applications
  // go first, so no count includes a row the list leaves out.
  const searched = useMemo(
    () => searchApplications(systemShown ? items : withoutSystem(items), textOf(query)),
    [items, systemShown, query],
  );

  // Narrow first, order last: sorting only what survived is the cheaper half, and the order the rows
  // appear in has to be the final word.
  const visible = useMemo(
    () => sortByDisplayName(filterApplications(searched, query, available), sort),
    [searched, query, available, sort],
  );

  const fields = useMemo(
    () =>
      applicationFields(
        searched,
        query,
        available,
        { status: marketStatus },
        {
          state: stateFieldLabel,
          started: startedLabel,
          stopped: stoppedLabel,
          installed: installedLabel,
          upgrade: upgradeFieldLabel,
          yes: yesLabel,
          no: noLabel,
          marketFailed: marketFailedLabel,
        },
      ),
    [
      searched,
      query,
      available,
      marketStatus,
      stateFieldLabel,
      startedLabel,
      stoppedLabel,
      installedLabel,
      upgradeFieldLabel,
      yesLabel,
      noLabel,
      marketFailedLabel,
    ],
  );

  // Above the list and outside the query: a jar on its way up is not an application yet, so there is
  // nothing to search or sort it by. The spinner sits where an application's icon would, which is
  // what keeps the file name aligned with the names below it.
  const uploadRows = useMemo(
    () =>
      Object.entries(uploads).map(([id, { fileName, percent }]) =>
        toUploadRow(
          id,
          fileName,
          <LoaderCircle size={24} strokeWidth={1.5} className="animate-spin" aria-hidden />,
          <ProgressBar progress={percent ?? 0} label={uploadingLabel} className="w-34" />,
        ),
      ),
    [uploads, uploadingLabel],
  );

  const section = useBrowseSection({
    activeKey,
    openItem,
    closeItem,
    items,
    status,
    selection: applicationsSelection,
    filter: applicationsFilter,
    visible,
    // A fresh icon element per row: Preact writes into a vnode as it renders it.
    toRow: (application) =>
      toApplicationRow(application, {
        icon: (
          <ApplicationIcon
            icon={application.icon}
            system={application.system}
            local={application.local}
          />
        ),
        kindLabel: i18n(applicationKindLabelKey(applicationKindOf(application))),
        // Always a cell, so the kind to its left stays in column where an application has no version.
        version: (
          <ApplicationVersions
            installed={application.version}
            updateAvailable={available.has(application.key)}
          />
        ),
        stateLabel: i18n(applicationStateLabelKey(displayStateOf(application))),
      }),
    leadingRows: uploadRows,
    reload: () => {
      void loadApplications();
      void loadMarketApplications();
    },
  });

  /*
   * ! `details` is one element rather than a router's `<Outlet />`: the shell owns the url, so the
   * ! panel reads the active row from this mount's frame instead of from a child route.
   *
   * ? A root element rather than a fragment: the host keeps every section mounted, so a test scopes
   * ? its selectors to this one by the name on it.
   */
  return (
    <div data-component={APPLICATIONS_PAGE_NAME} className="flex min-h-0 min-w-0 flex-1 flex-col">
      <BrowseScreen
        {...section}
        actions={actions}
        emptyLabel={emptyLabel}
        filterPlaceholder={filterPlaceholder}
        fields={fields}
        details={<ApplicationsItemPage />}
        // ? The toggle rides in the sort's slot, which is the header's only one and sits right where
        // ? it belongs, before Refresh: a slot of its own would be a widget change app-users does
        // ? not need.
        sort={
          <>
            <BrowseSort
              options={sortOptions}
              value={sort}
              onChange={setApplicationsSort}
              defaultValue={DEFAULT_SORT_DIRECTION}
            />
            <SystemApplicationsToggle shown={systemShown} onShownChange={setSystemShown} />
          </>
        }
      />

      {/* Mounted whether or not they are open — each is its own store's subscriber, and the details
          panel reads install progress through the install dialog. */}
      <InstallApplicationsDialog />
      <UninstallApplicationsDialog />
      <ConfirmMajorUpdateDialog />
      <ConfirmForceInstallDialog />
      <ConfirmForceUninstallDialog />
    </div>
  );
}

ApplicationsPage.displayName = APPLICATIONS_PAGE_NAME;
