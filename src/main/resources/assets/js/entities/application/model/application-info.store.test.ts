import { AppError } from '@enonic/ui-utils';
import { errAsync, ResultAsync } from 'neverthrow';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { fetchApplicationInfo } from '../api/application-info.api';
import {
  $applicationsInfo,
  ensureApplicationInfo,
  forgetApplicationInfo,
  invalidateApplicationInfo,
} from './application-info.store';
import type { ApplicationInfo } from './application.types';

vi.mock('../api/application-info.api', () => ({ fetchApplicationInfo: vi.fn() }));

const BOOSTER = 'com.enonic.app.booster';
const FATHOM = 'com.enonic.app.fathom';

function info(deploymentPath?: string): ApplicationInfo {
  return {
    contentTypes: [],
    mixins: [],
    formFragments: [],
    pages: [],
    parts: [],
    layouts: [],
    macros: [],
    tasks: [],
    adminTools: [],
    adminExtensions: [],
    apis: [],
    deploymentPath,
  };
}

function answersWith(byKey: (key: string) => ApplicationInfo | undefined): void {
  vi.mocked(fetchApplicationInfo).mockImplementation((key) =>
    ResultAsync.fromSafePromise(Promise.resolve(byKey(key))),
  );
}

async function settled(key: string, status: string): Promise<void> {
  await vi.waitFor(() => expect($applicationsInfo.get()[key]?.status).toBe(status));
}

beforeEach(() => {
  $applicationsInfo.set({});
  vi.mocked(fetchApplicationInfo).mockReset();
  answersWith(() => info());
});

describe('ensureApplicationInfo', () => {
  it('loads an application it has no entry for', async () => {
    answersWith(() => info('/webapp/booster'));

    ensureApplicationInfo(BOOSTER);
    expect($applicationsInfo.get()[BOOSTER]?.status).toBe('loading');
    await settled(BOOSTER, 'ready');

    expect($applicationsInfo.get()[BOOSTER]?.info?.deploymentPath).toBe('/webapp/booster');
    expect(fetchApplicationInfo).toHaveBeenCalledTimes(1);
  });

  it('serves an entry it already holds', async () => {
    ensureApplicationInfo(BOOSTER);
    await settled(BOOSTER, 'ready');

    ensureApplicationInfo(BOOSTER);

    expect(fetchApplicationInfo).toHaveBeenCalledTimes(1);
  });

  it('sends one request for two calls that race', async () => {
    let answerSlowly: ((info: ApplicationInfo) => void) | undefined;
    vi.mocked(fetchApplicationInfo).mockReturnValueOnce(
      ResultAsync.fromSafePromise(
        new Promise<ApplicationInfo>((resolve) => {
          answerSlowly = resolve;
        }),
      ),
    );

    ensureApplicationInfo(BOOSTER);
    ensureApplicationInfo(BOOSTER);
    answerSlowly?.(info());
    await settled(BOOSTER, 'ready');

    expect(fetchApplicationInfo).toHaveBeenCalledTimes(1);
  });

  it('reports a ready entry with no info where no application answers to the key', async () => {
    answersWith(() => undefined);

    ensureApplicationInfo('com.example.absent');
    await settled('com.example.absent', 'ready');

    expect($applicationsInfo.get()['com.example.absent']?.info).toBeUndefined();
  });

  it('keeps the error message and retries the next time it is asked', async () => {
    vi.mocked(fetchApplicationInfo).mockReturnValueOnce(errAsync(new AppError('Endpoint is down')));

    ensureApplicationInfo(BOOSTER);
    await settled(BOOSTER, 'error');
    expect($applicationsInfo.get()[BOOSTER]?.error).toBe('Endpoint is down');

    ensureApplicationInfo(BOOSTER);
    await settled(BOOSTER, 'ready');

    expect(fetchApplicationInfo).toHaveBeenCalledTimes(2);
  });
});

describe('invalidateApplicationInfo', () => {
  // An open panel asks again because its entry went missing or stale — that part is `useApplicationInfo`,
  // and a hook needs a renderer this suite does not have.
  it('keeps a ready entry until the next ask has been answered', async () => {
    answersWith(() => info('/webapp/before'));
    ensureApplicationInfo(BOOSTER);
    await settled(BOOSTER, 'ready');

    invalidateApplicationInfo(BOOSTER);

    expect($applicationsInfo.get()[BOOSTER]).toMatchObject({ status: 'ready', stale: 1 });
    expect($applicationsInfo.get()[BOOSTER]?.info?.deploymentPath).toBe('/webapp/before');

    answersWith(() => info('/webapp/after'));
    ensureApplicationInfo(BOOSTER);
    expect($applicationsInfo.get()[BOOSTER]?.info?.deploymentPath).toBe('/webapp/before');
    await vi.waitFor(() => expect($applicationsInfo.get()[BOOSTER]?.stale).toBeUndefined());

    expect(fetchApplicationInfo).toHaveBeenCalledTimes(2);
    expect($applicationsInfo.get()[BOOSTER]?.info?.deploymentPath).toBe('/webapp/after');
  });

  it('keeps a stale entry through a re-read that fails', async () => {
    answersWith(() => info('/webapp/before'));
    ensureApplicationInfo(BOOSTER);
    await settled(BOOSTER, 'ready');
    invalidateApplicationInfo(BOOSTER);

    vi.mocked(fetchApplicationInfo).mockReturnValueOnce(errAsync(new AppError('Endpoint is down')));
    ensureApplicationInfo(BOOSTER);
    await vi.waitFor(() => expect(fetchApplicationInfo).toHaveBeenCalledTimes(2));
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect($applicationsInfo.get()[BOOSTER]).toMatchObject({ status: 'ready', stale: 1 });
    expect($applicationsInfo.get()[BOOSTER]?.info?.deploymentPath).toBe('/webapp/before');
  });

  it('marks a stale entry again, so a re-read that failed is asked for once more', async () => {
    answersWith(() => info('/webapp/before'));
    ensureApplicationInfo(BOOSTER);
    await settled(BOOSTER, 'ready');
    invalidateApplicationInfo(BOOSTER);

    vi.mocked(fetchApplicationInfo).mockReturnValueOnce(errAsync(new AppError('Endpoint is down')));
    ensureApplicationInfo(BOOSTER);
    await vi.waitFor(() => expect(fetchApplicationInfo).toHaveBeenCalledTimes(2));
    await new Promise((resolve) => setTimeout(resolve, 0));

    answersWith(() => info('/webapp/after'));
    invalidateApplicationInfo(BOOSTER);
    expect($applicationsInfo.get()[BOOSTER]?.stale).toBe(2);

    ensureApplicationInfo(BOOSTER);
    await vi.waitFor(() => expect($applicationsInfo.get()[BOOSTER]?.stale).toBeUndefined());

    expect(fetchApplicationInfo).toHaveBeenCalledTimes(3);
    expect($applicationsInfo.get()[BOOSTER]?.info?.deploymentPath).toBe('/webapp/after');
  });

  it('marks again a re-read it cut short, the answer in flight dropped', async () => {
    answersWith(() => info('/webapp/before'));
    ensureApplicationInfo(BOOSTER);
    await settled(BOOSTER, 'ready');
    invalidateApplicationInfo(BOOSTER);

    let answerSlowly: ((info: ApplicationInfo) => void) | undefined;
    vi.mocked(fetchApplicationInfo).mockReturnValueOnce(
      ResultAsync.fromSafePromise(
        new Promise<ApplicationInfo>((resolve) => {
          answerSlowly = resolve;
        }),
      ),
    );
    ensureApplicationInfo(BOOSTER);

    invalidateApplicationInfo(BOOSTER);
    answerSlowly?.(info('/webapp/outdated'));
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect($applicationsInfo.get()[BOOSTER]).toMatchObject({ status: 'ready', stale: 2 });
    expect($applicationsInfo.get()[BOOSTER]?.info?.deploymentPath).toBe('/webapp/before');
  });

  it('drops an entry that has nothing to keep', async () => {
    vi.mocked(fetchApplicationInfo).mockReturnValueOnce(errAsync(new AppError('Endpoint is down')));
    ensureApplicationInfo(BOOSTER);
    await settled(BOOSTER, 'error');

    invalidateApplicationInfo(BOOSTER);

    expect($applicationsInfo.get()[BOOSTER]).toBeUndefined();
  });

  it('drops an answer that is already in flight', async () => {
    let answerSlowly: ((info: ApplicationInfo) => void) | undefined;
    vi.mocked(fetchApplicationInfo).mockReturnValueOnce(
      ResultAsync.fromSafePromise(
        new Promise<ApplicationInfo>((resolve) => {
          answerSlowly = resolve;
        }),
      ),
    );

    ensureApplicationInfo(BOOSTER);
    invalidateApplicationInfo(BOOSTER);
    answerSlowly?.(info('/webapp/stale'));
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect($applicationsInfo.get()[BOOSTER]?.info?.deploymentPath).not.toBe('/webapp/stale');
  });

  it('does nothing for a key it holds no entry for', () => {
    invalidateApplicationInfo('com.example.unknown');

    expect($applicationsInfo.get()).toEqual({});
    expect(fetchApplicationInfo).not.toHaveBeenCalled();
  });
});

describe('forgetApplicationInfo', () => {
  it('drops a ready entry, so the next ask starts from nothing', async () => {
    answersWith(() => info('/webapp/removed'));
    ensureApplicationInfo(BOOSTER);
    await settled(BOOSTER, 'ready');

    forgetApplicationInfo(BOOSTER);
    expect($applicationsInfo.get()[BOOSTER]).toBeUndefined();

    answersWith(() => info('/webapp/installed'));
    ensureApplicationInfo(BOOSTER);
    expect($applicationsInfo.get()[BOOSTER]).toEqual({ status: 'loading' });
    await settled(BOOSTER, 'ready');

    expect($applicationsInfo.get()[BOOSTER]?.info?.deploymentPath).toBe('/webapp/installed');
  });

  it('drops an answer that is already in flight', async () => {
    let answerSlowly: ((info: ApplicationInfo) => void) | undefined;
    vi.mocked(fetchApplicationInfo).mockReturnValueOnce(
      ResultAsync.fromSafePromise(
        new Promise<ApplicationInfo>((resolve) => {
          answerSlowly = resolve;
        }),
      ),
    );

    ensureApplicationInfo(BOOSTER);
    forgetApplicationInfo(BOOSTER);
    answerSlowly?.(info('/webapp/removed'));
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect($applicationsInfo.get()[BOOSTER]).toBeUndefined();
  });
});

describe('two applications', () => {
  it('keeps an entry per key, so stepping back and forth costs one request each', async () => {
    answersWith((key) => info(`/webapp/${key}`));

    ensureApplicationInfo(BOOSTER);
    await settled(BOOSTER, 'ready');
    ensureApplicationInfo(FATHOM);
    await settled(FATHOM, 'ready');
    ensureApplicationInfo(BOOSTER);

    expect(fetchApplicationInfo).toHaveBeenCalledTimes(2);
    expect($applicationsInfo.get()[BOOSTER]?.info?.deploymentPath).toBe(`/webapp/${BOOSTER}`);
    expect($applicationsInfo.get()[FATHOM]?.info?.deploymentPath).toBe(`/webapp/${FATHOM}`);
  });
});
