import { describe, expect, it } from 'vitest';

import type { Application } from '../../../entities/application';
import { isVirtualApplication } from './uninstall-confirmation';

function application(key: string, overrides: Partial<Application> = {}): Application {
  return {
    key,
    displayName: key,
    version: '1.0.0',
    state: 'STARTED',
    system: false,
    local: false,
    codeless: false,
    onNode: true,
    schemaWritable: false,
    ...overrides,
  };
}

describe('isVirtualApplication', () => {
  it('denies an application with a jar behind it, codeless or not', () => {
    expect(isVirtualApplication(application('com.enonic.app.booster'))).toBe(false);
    expect(isVirtualApplication(application('com.enonic.app.site', { local: true }))).toBe(false);
    expect(isVirtualApplication(application('com.enonic.app.schema', { codeless: true }))).toBe(
      false,
    );
  });

  // A virtual application exists as nodes only: once uninstalled there is no jar to bring it back.
  it('sees a codeless application declaring no version', () => {
    expect(
      isVirtualApplication(
        application('com.enonic.app.demo', { codeless: true, version: undefined }),
      ),
    ).toBe(true);
  });
});
