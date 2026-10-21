import { beforeEach, describe, expect, it, vi } from 'vitest';

import { forceInstallTargetName, runForceInstall } from './force-install';
import type { ForceInstallTarget } from './force-install-dialog.store';
import { runMarketInstall } from './install-market-application';
import type { MarketRow } from './market-rows';
import { runJarUpload } from './upload-applications';

vi.mock('./install-market-application', () => ({
  runMarketInstall: vi.fn(),
}));

vi.mock('./upload-applications', () => ({
  runJarUpload: vi.fn(),
}));

const notify = vi.fn();

const row: MarketRow = {
  key: 'com.enonic.app.booster',
  displayName: 'Booster',
  availableVersion: '3.0.1',
  downloadUrl: 'https://repo.enonic.com/booster-3.0.1.jar',
  sha512: 'abc',
  status: 'update',
  installedVersion: '3.0.0',
};

const jars = [new File(['a'], 'booster.jar'), new File(['b'], 'fathom.jar')];

const market: ForceInstallTarget = { kind: 'market', row };
const upload: ForceInstallTarget = { kind: 'upload', files: jars };

beforeEach(() => {
  vi.mocked(runMarketInstall).mockReset();
  vi.mocked(runJarUpload).mockReset();
});

describe('forceInstallTargetName', () => {
  it('names a market row by its display name', () => {
    expect(forceInstallTargetName(market)).toBe('Booster');
  });

  it('names an upload by its files', () => {
    expect(forceInstallTargetName(upload)).toBe('booster.jar, fathom.jar');
  });
});

describe('runForceInstall', () => {
  it('installs the market row again, with force', async () => {
    await runForceInstall(market, notify);

    expect(runMarketInstall).toHaveBeenCalledWith(row, notify, { force: true });
    expect(runJarUpload).not.toHaveBeenCalled();
  });

  it('uploads the jars again, with force', async () => {
    await runForceInstall(upload, notify);

    expect(runJarUpload).toHaveBeenCalledWith(jars, notify, { force: true });
    expect(runMarketInstall).not.toHaveBeenCalled();
  });
});
