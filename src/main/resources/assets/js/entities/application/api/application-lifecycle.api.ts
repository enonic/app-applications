import { AppError } from '@enonic/ui-utils';
import { requestJson } from '@enonic/ui-utils/request';
import { errAsync, type ResultAsync } from 'neverthrow';

import { serverAppUrl } from '../../../shared/config';

// The wire shape of XP core's `server:app` start/stop/uninstall endpoints (ApplicationApiHandler):
// one POST per action for any number of keys, answered with a per-key outcome. A refusal that the
// same request with `force` would carry out is marked `forceRequired`; the mark is left out otherwise.
type LifecycleResultDto = {
  results: { id: string; success: boolean; message?: string; forceRequired?: boolean }[];
};

export type LifecycleOutcome = {
  /** The keys core refused outright. */
  failedKeys: string[];
  /** The keys core refused for want of `force`: neither done nor failed, but a question. */
  forceRequiredKeys: string[];
};

/** Starts the given applications through XP's `server:app` api. */
export function postStartApplications(
  keys: readonly string[],
): ResultAsync<LifecycleOutcome, AppError> {
  return postLifecycleAction(serverAppUrl('start'), keys);
}

/** Stops the given applications through XP's `server:app` api. */
export function postStopApplications(
  keys: readonly string[],
): ResultAsync<LifecycleOutcome, AppError> {
  return postLifecycleAction(serverAppUrl('stop'), keys);
}

export type UninstallOptions = {
  /**
   * Uninstall what exists as nodes only: a codeless application, which is its descriptor and schema
   * nodes, or an application whose schema was modified after it was installed, which loses the
   * modifications. Core refuses the key without it, as a `forceRequired` key rather than an error
   * status.
   */
  force?: boolean;
};

/** Uninstalls the given applications through XP's `server:app` api. */
export function postUninstallApplications(
  keys: readonly string[],
  { force = false }: UninstallOptions = {},
): ResultAsync<LifecycleOutcome, AppError> {
  return postLifecycleAction(serverAppUrl('uninstall'), keys, force);
}

// *
// * Internal
// *

function postLifecycleAction(
  url: string | undefined,
  keys: readonly string[],
  force = false,
): ResultAsync<LifecycleOutcome, AppError> {
  // ! Unreachable once the bootstrap has filled the config store — nothing renders before it — so
  // ! this is calling too early rather than a state the section has to show.
  if (url == null) {
    return errAsync(new AppError('The section has not read its configuration'));
  }

  return requestJson<LifecycleResultDto>(url, {
    method: 'POST',
    body: { key: keys, ...(force && { force }) },
  }).map(({ results }) => {
    const refused = results.filter(({ success }) => !success);

    return {
      failedKeys: refused.filter(({ forceRequired }) => !forceRequired).map(({ id }) => id),
      forceRequiredKeys: refused.filter(({ forceRequired }) => forceRequired).map(({ id }) => id),
    };
  });
}
