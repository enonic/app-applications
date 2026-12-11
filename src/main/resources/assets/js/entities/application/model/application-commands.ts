import type { AppError } from '@enonic/ui-utils';
import type { Result, ResultAsync } from 'neverthrow';

import type { Notify } from '../../../shared/host';
import { i18n } from '../../../shared/i18n';
import {
  type LifecycleOutcome,
  postStartApplications,
  postStopApplications,
  postUninstallApplications,
} from '../api/application-lifecycle.api';
import {
  type InstalledApplication,
  postInstallApplicationFromFile,
  postInstallApplicationFromUrl,
} from '../api/applications.api';
import { invalidateApplicationInfo } from './application-info.store';
import { endUpload, queueUploads, receiveUploadProgress } from './application-uploads.store';
import type { Application } from './application.types';
import { loadApplication, loadApplications } from './applications.load';
import { ForceRequiredError } from './force-required';

const TEXT = {
  startFailed: 'applications.notify.startFailed',
  stopFailed: 'applications.notify.stopFailed',
  uninstalled: 'applications.notify.uninstalled',
  uninstallFailed: 'applications.notify.uninstallFailed',
  installed: 'applications.notify.installed',
  installFailed: 'applications.notify.installFailed',
  uploadFailed: 'applications.notify.uploadFailed',
  updated: 'applications.notify.updated',
  updateFailed: 'applications.notify.updateFailed',
} as const;

export type InstallApplicationParams = {
  /** What the notifications name it: the market's display name, not a key. */
  displayName: string;
  url: string;
  sha512?: string;
  /** An update of something already installed, which is all the wording differs by. */
  updating?: boolean;
  /**
   * Install over what exists as nodes only, after the operator was asked: without it core answers
   * a `ForceRequiredError`, which is the question rather than a failure.
   */
  force?: boolean;
};

export type UploadApplicationsOptions = {
  /** As for an install from the market. */
  force?: boolean;
};

export type UninstallApplicationsOptions = {
  /**
   * Remove what exists as nodes only along with the application: the descriptor and schema of a
   * codeless one, or the modifications made to a schema after its application was installed. Core
   * refuses the key without it, and the confirmation that said so is what passes it.
   */
  force?: boolean;
};

/**
 * ! Every command takes the `notify` of the mount that runs it and never reaches for the host: one
 * ! module instance may serve several mounts, and only the component tree knows which one it is in.
 * ! The messages are localized here, where the outcome is known; the frame only shows them.
 */
export async function startApplications(
  applications: readonly Application[],
  notify: Notify,
): Promise<void> {
  await runLifecycleAction(applications, postStartApplications, TEXT.startFailed, notify);
}

export async function stopApplications(
  applications: readonly Application[],
  notify: Notify,
): Promise<void> {
  await runLifecycleAction(applications, postStopApplications, TEXT.stopFailed, notify);
}

/**
 * Answers the applications core would only uninstall with `force`, for the caller to ask about:
 * nothing is said of them, as of a jar core would only install over, since the question is not a
 * failure. The confirmation knows a codeless application beforehand and passes the flag for it; a
 * schema modified after its application was installed is known to core alone, so it is asked after.
 */
export async function uninstallApplications(
  applications: readonly Application[],
  notify: Notify,
  { force = false }: UninstallApplicationsOptions = {},
): Promise<readonly Application[]> {
  const forceRequiredKeys = await runLifecycleAction(
    applications,
    (keys) => postUninstallApplications(keys, { force }),
    TEXT.uninstallFailed,
    notify,
    TEXT.uninstalled,
  );

  return applications.filter(({ key }) => forceRequiredKeys.includes(key));
}

/**
 * ? A `ForceRequiredError` is handed back unsaid: it is core asking whether to replace what exists
 * ? as nodes only, and the caller is what can ask the operator and send the install again with
 * ? `force`. A toast would report a failure that is not one.
 */
export async function installApplication(
  { displayName, url, sha512, updating = false, force = false }: InstallApplicationParams,
  notify: Notify,
): Promise<Result<InstalledApplication, AppError>> {
  const result = await postInstallApplicationFromUrl({ url, sha512, force });

  result.match(
    ({ key }) => {
      notify('success', i18n(updating ? TEXT.updated : TEXT.installed, displayName));
      resyncWithoutEvents([key]);
    },
    (error) => {
      if (!(error instanceof ForceRequiredError)) {
        notify(
          'error',
          i18n(updating ? TEXT.updateFailed : TEXT.installFailed, displayName, error.message),
        );
      }
    },
  );

  return result;
}

/**
 * Answers the jars core would only install over with `force`, for the caller to ask about.
 *
 * ! Queued together, sent one at a time: core reads and stores the jar on the thread serving the request,
 * ! and the app this replaces uploaded with `maxConnections: 1` for the same reason.
 */
export async function uploadApplications(
  files: readonly File[],
  notify: Notify,
  { force = false }: UploadApplicationsOptions = {},
): Promise<readonly File[]> {
  const ids = queueUploads(files.map(({ name }) => name));
  const refused: File[] = [];

  for (const [index, file] of files.entries()) {
    const result = await uploadApplication(file, ids[index], notify, force);

    if (result.isErr() && result.error instanceof ForceRequiredError) {
      refused.push(file);
    }
  }

  return refused;
}

/** One jar, under the id it was queued as. A `ForceRequiredError` is handed back unsaid, as above. */
export async function uploadApplication(
  file: File,
  id: string,
  notify: Notify,
  force = false,
): Promise<Result<InstalledApplication, AppError>> {
  const result = await postInstallApplicationFromFile({
    file,
    force,
    onProgress: (percent) => receiveUploadProgress(id, percent),
  });

  result.match(
    ({ key, displayName }) => {
      notify('success', i18n(TEXT.installed, displayName));
      resyncWithoutEvents([key]);
    },
    (error) => {
      if (!(error instanceof ForceRequiredError)) {
        notify('error', i18n(TEXT.uploadFailed, file.name, error.message));
      }
    },
  );

  endUpload(id);

  return result;
}

// *
// * Internal
// *

/** Answers the keys core refused for want of `force`, which only an uninstall ever has. */
async function runLifecycleAction(
  applications: readonly Application[],
  request: (keys: readonly string[]) => ResultAsync<LifecycleOutcome, AppError>,
  failureKey: string,
  notify: Notify,
  successKey?: string,
): Promise<readonly string[]> {
  if (applications.length === 0) {
    return [];
  }
  const keys = applications.map(({ key }) => key);

  const result = await request(keys);

  return result.match(
    ({ failedKeys, forceRequiredKeys }) => {
      failedKeys.forEach((key) => notify('error', i18n(failureKey, nameOf(applications, key))));

      const changedKeys = keys.filter(
        (key) => !failedKeys.includes(key) && !forceRequiredKeys.includes(key),
      );

      if (successKey != null) {
        changedKeys.forEach((key) =>
          notify('success', i18n(successKey, nameOf(applications, key))),
        );
      }

      resyncWithoutEvents(changedKeys);

      return forceRequiredKeys;
    },
    () => {
      keys.forEach((key) => notify('error', i18n(failureKey, nameOf(applications, key))));

      return [];
    },
  );
}

/**
 * Refetches after a lifecycle call. XP publishes STARTED/STOPPED from inside the request being served,
 * so the hub usually refetches this anyway — but its client reports no connection state, and one
 * redundant round trip beats a list left stale by a feed that was down. ! One request, not one per key
 * — ours serialize. What each application provides is forgotten too, as the hub would have it: the
 * panel asks for it whatever the state, so what a stopped bundle no longer serves must not outlive
 * the row saying so.
 */
function resyncWithoutEvents(keys: readonly string[]): void {
  if (keys.length === 0) {
    return;
  }

  keys.forEach((key) => invalidateApplicationInfo(key));

  if (keys.length === 1 && keys[0] != null) {
    void loadApplication(keys[0]);
    return;
  }

  void loadApplications();
}

function nameOf(applications: readonly Application[], key: string): string {
  return applications.find((application) => application.key === key)?.displayName ?? key;
}
