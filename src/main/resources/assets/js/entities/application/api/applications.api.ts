import { AppError, RequestError } from '@enonic/ui-utils';
import { requestJson } from '@enonic/ui-utils/request';
import { errAsync, okAsync, ResultAsync } from 'neverthrow';

import {
  type GraphQlRoot,
  requestGraphQl,
  requestGraphQlDocument,
  requestUploadJson,
} from '../../../shared/api';
import { serverAppUrl } from '../../../shared/config';
import type { Application, ApplicationState } from '../model/application.types';
import { ForceRequiredError } from '../model/force-required';

// The last four are the details panel's, not a row's: they are scalars off the application and
// descriptor this query already loads, while `applicationInfo` costs a jar walk per field.
const APPLICATION_FIELDS = `
  key
  displayName
  description
  version
  state
  system
  local
  codeless
  onNode
  schemaWritable
  installedTime
  modifiedTime
  systemVersion
  vendorName
  vendorUrl
`;

export const APPLICATIONS_ROOT: GraphQlRoot = {
  field: 'applications',
  selection: `{${APPLICATION_FIELDS}}`,
};

// ! A document rather than a root: `application(key:)` answers `null` for a key nothing is installed
// ! under, which is an answer the store acts on — it drops the row — and `requestGraphQl` treats a
// ! missing field as a failure.
const APPLICATION_DOCUMENT = `
  query Application($key: String!) {
    application(key: $key) {${APPLICATION_FIELDS}}
  }
`;

type ApplicationRowDto = {
  key: string;
  displayName: string;
  description: string | null;
  version: string | null;
  state: ApplicationState;
  system: boolean;
  local: boolean;
  codeless: boolean;
  onNode: boolean;
  schemaWritable: boolean;
  installedTime: string | null;
  modifiedTime: string | null;
  systemVersion: string | null;
  vendorName: string | null;
  vendorUrl: string | null;
};

type ApplicationsResult = { applications: ApplicationRowDto[] };

type ApplicationResult = { application: ApplicationRowDto | null };

// The one field read off core's own list (`GET server:app/`, ApplicationInfoJson): the rest of a row still
// comes from the section's schema. ! Absent rather than null for an application that ships no icon.
type IconHashesDto = { applications: { key: string; iconHash?: string }[] };

type IconUrls = ReadonlyMap<string, string>;

// The wire shape both of XP core's install endpoints answer with (ApplicationInfoJson): the
// application as it now stands installed. Its key is core's, which need not be the key the market
// listed it as.
type InstalledApplicationDto = {
  key: string;
  version: string;
  /**
   * The descriptor's title. ! Absent rather than null where an application ships none — core's mapper is
   * configured `NON_NULL`.
   */
  title?: string;
};

export type InstallFromUrlParams = {
  /** A download url out of the market catalogue. */
  url: string;
  /**
   * The checksum the market published. Core requires one unless `installUrl.checksumRequired` is off, and
   * pre-XP-8 releases have none — so it is optional here, and core is what refuses.
   */
  sha512?: string;
  /**
   * Install over an application whose descriptor or schema exists as nodes only — a codeless one, or
   * one whose schema was modified after it was installed. Without it core refuses with a 409, which
   * arrives as a `ForceRequiredError`; with it a 409 is the failure it says it is.
   */
  force?: boolean;
};

export type InstallFromFileParams = {
  /** The jar the operator picked. */
  file: File;
  /** How much of it has gone out, 0–100. */
  onProgress?: (percent: number) => void;
  /** As for an install from a url. */
  force?: boolean;
};

export type InstalledApplication = {
  key: string;
  version: string;
  /** What to call it, for a caller that has no name of its own — an upload has only a file name. */
  displayName: string;
};

export function fetchApplications(signal?: AbortSignal): ResultAsync<Application[], AppError> {
  return ResultAsync.combine([
    requestGraphQl<ApplicationsResult>(APPLICATIONS_ROOT, { signal }),
    fetchIconUrls(signal),
  ]).map(([{ applications }, iconUrls]) => applications.map((dto) => toApplication(dto, iconUrls)));
}

export function fetchApplication(
  key: string,
  signal?: AbortSignal,
): ResultAsync<Application | undefined, AppError> {
  return ResultAsync.combine([
    requestGraphQlDocument<ApplicationResult>(APPLICATION_DOCUMENT, { key }, signal),
    fetchIconUrls(signal),
  ]).map(([{ application }, iconUrls]) =>
    application == null ? undefined : toApplication(application, iconUrls),
  );
}

/** Installs an application from a url through XP's `server:app` api. */
export function postInstallApplicationFromUrl({
  url,
  sha512,
  force = false,
}: InstallFromUrlParams): ResultAsync<InstalledApplication, AppError> {
  const endpoint = serverAppUrl('installUrl');

  // ! Unreachable once the bootstrap has filled the config store — nothing renders before it — so
  // ! this is calling too early rather than a state the section has to show.
  if (endpoint == null) {
    return errAsync(new AppError('The section has not read its configuration'));
  }

  return requestJson<InstalledApplicationDto>(endpoint, {
    method: 'POST',
    body: { URL: url, ...(sha512 != null && { sha512 }), ...(force && { force }) },
  })
    .map(toInstalledApplication)
    .mapErr((error) => toInstallError(error, force));
}

/** Installs an application from a jar the operator picked, through XP's `server:app` api. */
export function postInstallApplicationFromFile({
  file,
  onProgress,
  force = false,
}: InstallFromFileParams): ResultAsync<InstalledApplication, AppError> {
  const endpoint = serverAppUrl('install');

  if (endpoint == null) {
    return errAsync(new AppError('The section has not read its configuration'));
  }

  const formData = new FormData();
  formData.append('file', file);
  if (force) {
    formData.append('force', 'true');
  }

  return requestUploadJson<InstalledApplicationDto>(endpoint, { formData, onProgress })
    .map(toInstalledApplication)
    .mapErr((error) => toInstallError(error, force));
}

// *
// * Internal
// *

// ! 409 is the one status core gives a meaning of its own on either install endpoint: the
// ! application in place is codeless, or its schema was modified after it was installed, and the
// ! same request with `force` installs. Core answers 409 for a url outside its allowlist or
// ! without the checksum it requires as well, and nothing in the response tells the two apart. So
// ! a 409 on a request that carried `force` already is the failure it says it is, with core's
// ! message: asking again would ask without end. Every other status is the failure it says it is.
function toInstallError(error: AppError, force: boolean): AppError {
  return !force && error instanceof RequestError && error.status === 409
    ? new ForceRequiredError(error.message, error)
    : error;
}

// An application with no descriptor title is named by its key, which is what the browse list shows
// for it too.
function toInstalledApplication({
  key,
  version,
  title,
}: InstalledApplicationDto): InstalledApplication {
  return { key, version, displayName: title ?? key };
}

// ? An icon is decoration, so a core that cannot answer — a host tool that does not mount the api, an XP
// ? older than the icon route — costs the icons and not the list. `server:app` has no read for one
// ? application, so a single row's reload reads every hash as well.
function fetchIconUrls(signal?: AbortSignal): ResultAsync<IconUrls, never> {
  const list = serverAppUrl();
  const icon = serverAppUrl('icon');

  if (list == null || icon == null) {
    return okAsync(new Map());
  }

  return requestJson<IconHashesDto>(`${list}/`, { signal })
    .map(({ applications }) => {
      const urls = new Map<string, string>();

      for (const { key, iconHash } of applications) {
        if (iconHash != null) {
          urls.set(key, `${icon}?key=${encodeURIComponent(key)}&v=${encodeURIComponent(iconHash)}`);
        }
      }

      return urls;
    })
    .orElse(() => okAsync(new Map()));
}

function toApplication(dto: ApplicationRowDto, iconUrls: IconUrls): Application {
  return {
    key: dto.key,
    displayName: dto.displayName,
    description: dto.description ?? undefined,
    version: dto.version ?? undefined,
    state: dto.state,
    system: dto.system,
    local: dto.local,
    codeless: dto.codeless,
    onNode: dto.onNode,
    schemaWritable: dto.schemaWritable,
    icon: iconUrls.get(dto.key),
    installedTime: dto.installedTime ?? undefined,
    modifiedTime: dto.modifiedTime ?? undefined,
    systemVersion: dto.systemVersion ?? undefined,
    vendorName: dto.vendorName ?? undefined,
    vendorUrl: dto.vendorUrl ?? undefined,
  };
}
