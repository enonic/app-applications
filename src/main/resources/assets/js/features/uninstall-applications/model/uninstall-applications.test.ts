import { beforeEach, describe, expect, it, vi } from 'vitest';

import { type Application, uninstallApplications } from '../../../entities/application';
import { $forceUninstallTargets, closeForceUninstallConfirm } from './force-uninstall-dialog.store';
import { forceUninstallTargetName, runUninstall } from './uninstall-applications';

vi.mock('../../../entities/application', () => ({
  uninstallApplications: vi.fn(),
}));

function application(key: string, displayName: string): Application {
  return {
    key,
    displayName,
    state: 'STARTED',
    system: false,
    local: false,
    codeless: false,
    onNode: true,
  };
}

const booster = application('com.enonic.app.booster', 'Booster');
const fathom = application('com.enonic.app.fathom', 'Fathom');

const notify = vi.fn();

beforeEach(() => {
  closeForceUninstallConfirm();
  vi.mocked(uninstallApplications).mockReset();
  vi.mocked(uninstallApplications).mockResolvedValue([]);
});

describe('runUninstall', () => {
  it('uninstalls what was confirmed, without force unless told', async () => {
    await runUninstall([booster, fathom], notify);

    expect(uninstallApplications).toHaveBeenCalledWith([booster, fathom], notify, { force: false });
    expect($forceUninstallTargets.get()).toBeUndefined();
  });

  // Core asking for force is the operator's question: the applications it refused are what the
  // dialog opens on, not the whole confirmation.
  it('puts the applications core wants force for to the operator', async () => {
    vi.mocked(uninstallApplications).mockResolvedValue([fathom]);

    await runUninstall([booster, fathom], notify);

    expect($forceUninstallTargets.get()).toEqual([fathom]);
  });

  it('passes force on, which is the answer to that question', async () => {
    await runUninstall([fathom], notify, { force: true });

    expect(uninstallApplications).toHaveBeenCalledWith([fathom], notify, { force: true });
    expect($forceUninstallTargets.get()).toBeUndefined();
  });
});

describe('forceUninstallTargetName', () => {
  it('names the applications by their display names', () => {
    expect(forceUninstallTargetName([booster, fathom])).toBe('Booster, Fathom');
  });
});
