import { describe, expect, it } from 'vitest';

import { applicationKindLabelKey, applicationKindOf } from './application-kind';

const INSTALLED = { system: false, local: false, codeless: false, version: '1.2.0' };

describe('applicationKindOf', () => {
  it('reports an application XP ships as system, whatever else it is', () => {
    expect(applicationKindOf({ ...INSTALLED, system: true })).toBe('SYSTEM');
    expect(applicationKindOf({ ...INSTALLED, system: true, local: true })).toBe('SYSTEM');
  });

  it('reports an application from the deploy directory as local', () => {
    expect(applicationKindOf({ ...INSTALLED, local: true })).toBe('LOCAL');
  });

  it('reports a codeless application declaring no version as virtual', () => {
    expect(applicationKindOf({ ...INSTALLED, codeless: true, version: undefined })).toBe('VIRTUAL');
  });

  it('reports a codeless application declaring a version as global', () => {
    expect(applicationKindOf({ ...INSTALLED, codeless: true })).toBe('GLOBAL');
  });

  it('reports an installed application with code as global', () => {
    expect(applicationKindOf(INSTALLED)).toBe('GLOBAL');
    expect(applicationKindOf({ ...INSTALLED, version: undefined })).toBe('GLOBAL');
  });
});

describe('applicationKindLabelKey', () => {
  it('names a phrase per kind', () => {
    expect(applicationKindLabelKey('SYSTEM')).toBe('applications.kind.system');
    expect(applicationKindLabelKey('LOCAL')).toBe('applications.kind.local');
    expect(applicationKindLabelKey('VIRTUAL')).toBe('applications.kind.virtual');
    expect(applicationKindLabelKey('GLOBAL')).toBe('applications.kind.global');
  });
});
