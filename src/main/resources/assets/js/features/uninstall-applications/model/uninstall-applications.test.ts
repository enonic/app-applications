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
    schemaWritable: false,
  };
}

const booster = application('com.enonic.app.booster', 'Booster');
const fathom = application('com.enonic.app.fathom', 'Fathom');
const virtual: Application = {
  ...application('com.enonic.app.virtual', 'Virtual'),
  codeless: true,
};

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

  // Core removes a codeless application with force only, and the confirmation is what passes it.
  it('uninstalls a codeless application with force, which the confirmation stands for', async () => {
    await runUninstall([virtual], notify);

    expect(uninstallApplications).toHaveBeenCalledWith([virtual], notify, { force: true });
  });

  // The flag goes with the whole request: sent together, the codeless application would carry it
  // onto a modified schema of the other, which the second question is for.
  it('keeps the codeless applications apart from the others, so force reaches only them', async () => {
    await runUninstall([booster, virtual, fathom], notify);

    expect(uninstallApplications).toHaveBeenNthCalledWith(1, [virtual], notify, { force: true });
    expect(uninstallApplications).toHaveBeenNthCalledWith(2, [booster, fathom], notify, {
      force: false,
    });
  });

  it('collects what core refused from both requests', async () => {
    vi.mocked(uninstallApplications).mockResolvedValueOnce([]).mockResolvedValueOnce([fathom]);

    await runUninstall([virtual, fathom], notify);

    expect($forceUninstallTargets.get()).toEqual([fathom]);
  });

  // Core asking for force is the operator's question: the applications it refused are what the
  // dialog opens on, not the whole confirmation.
  it('puts the applications core wants force for to the operator', async () => {
    vi.mocked(uninstallApplications).mockResolvedValueOnce([]).mockResolvedValueOnce([fathom]);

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
