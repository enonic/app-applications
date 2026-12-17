import { describe, expect, it } from 'vitest';

import { applicationKindLabelKey, applicationKindOf, hasEditableSchema } from './application-kind';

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

describe('hasEditableSchema', () => {
  it('holds for a virtual application in either mode', () => {
    expect(hasEditableSchema('VIRTUAL', false)).toBe(true);
    expect(hasEditableSchema('VIRTUAL', true)).toBe(true);
  });

  it('holds for a global application in DEV mode only', () => {
    expect(hasEditableSchema('GLOBAL', true)).toBe(true);
    expect(hasEditableSchema('GLOBAL', false)).toBe(false);
  });

  it('never holds for a local or a system application', () => {
    expect(hasEditableSchema('LOCAL', true)).toBe(false);
    expect(hasEditableSchema('SYSTEM', true)).toBe(false);
  });
});
