import { describe, expect, it } from 'vitest';

import type { Application } from '../../../entities/application';
import { uninstallExpectation, uninstallTargetLabel } from './uninstall-confirmation';

function application(
  key: string,
  displayName: string,
  overrides: Partial<Application> = {},
): Application {
  return {
    key,
    displayName,
    version: '1.0.0',
    state: 'STARTED',
    system: false,
    local: false,
    codeless: false,
    ...overrides,
  };
}

const booster = application('com.enonic.app.booster', 'Booster');
const local = application('com.enonic.app.site', 'Site', { local: true });
const codeless = application('com.enonic.app.schema', 'Schema', { codeless: true });
const virtual = application('com.enonic.app.demo', 'Demo App', {
  codeless: true,
  version: undefined,
});
const unnamed = application('com.enonic.app.bare', 'com.enonic.app.bare', {
  codeless: true,
  version: undefined,
});

describe('uninstallTargetLabel', () => {
  it('lists an application by its display name', () => {
    expect(uninstallTargetLabel(booster)).toBe('Booster');
    expect(uninstallTargetLabel(local)).toBe('Site');
    expect(uninstallTargetLabel(codeless)).toBe('Schema');
  });

  it('puts the key beside the display name of a virtual application', () => {
    expect(uninstallTargetLabel(virtual)).toBe('Demo App (com.enonic.app.demo)');
  });

  it('lists a virtual application titled by its key once', () => {
    expect(uninstallTargetLabel(unnamed)).toBe('com.enonic.app.bare');
  });
});

describe('uninstallExpectation', () => {
  it('asks for nothing for one application with a jar behind it', () => {
    expect(uninstallExpectation([booster])).toBeNull();
    expect(uninstallExpectation([local])).toBeNull();
    expect(uninstallExpectation([codeless])).toBeNull();
  });

  // A virtual application exists as nodes only: once uninstalled there is no jar to bring it back.
  it('asks for the key of one virtual application', () => {
    expect(uninstallExpectation([virtual])).toBe('com.enonic.app.demo');
  });

  it('asks for the count of several, a virtual one among them or not', () => {
    expect(uninstallExpectation([booster, local])).toBe(2);
    expect(uninstallExpectation([booster, virtual])).toBe(2);
  });

  it('asks for nothing while there is nothing to uninstall', () => {
    expect(uninstallExpectation([])).toBeNull();
  });
});
