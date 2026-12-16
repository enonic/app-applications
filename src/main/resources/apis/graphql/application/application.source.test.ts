import {
  get,
  getDescriptor,
  list,
  type Application,
  type ApplicationDescriptor,
} from '/lib/xp/app';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  type ApplicationSource,
  displayNameOf,
  getApplication,
  listApplications,
  versionOf,
} from './application.source';

function application(key: string, overrides: Partial<Application> = {}): Application {
  return {
    key,
    version: '1.0.0',
    systemVersion: '8.1.0',
    minSystemVersion: null,
    maxSystemVersion: null,
    modifiedTime: '2026-07-30T10:00:00Z',
    started: true,
    system: false,
    ...overrides,
  };
}

function descriptor(key: string, title: string | null): ApplicationDescriptor {
  return {
    key,
    description: `${key} description`,
    descriptionI18nKey: null,
    title,
    titleI18nKey: null,
    vendorName: 'Enonic AS',
    vendorUrl: 'https://enonic.com',
    url: null,
  };
}

function source(key: string, title: string | null): ApplicationSource {
  return { ...application(key), descriptor: title === null ? null : descriptor(key, title) };
}

afterEach(() => {
  vi.resetAllMocks();
});

describe('displayNameOf', () => {
  it('reports the descriptor title', () => {
    expect(displayNameOf(source('com.example.booster', 'Booster'))).toBe('Booster');
  });

  it('falls back to the key when the app ships no descriptor', () => {
    expect(displayNameOf(source('com.example.nodesc', null))).toBe('com.example.nodesc');
  });

  it('falls back to the key when the descriptor title is empty', () => {
    const withEmptyTitle = { ...source('com.example.blank', ''), descriptor: descriptor('x', '') };

    expect(displayNameOf(withEmptyTitle)).toBe('com.example.blank');
  });
});

describe('versionOf', () => {
  it('reports the version the application declares', () => {
    expect(versionOf(source('com.example.a', 'Alpha'))).toBe('1.0.0');
  });

  // XP answers `Version.emptyVersion` rather than null for an application that declares no version,
  // and lib-app hands it over as a host object, not a string.
  it('serves the empty version XP reports as none', () => {
    expect(versionOf({ ...source('com.example.a', 'Alpha'), version: '0.0.0' })).toBeNull();

    const hostObject = { toString: () => '0.0.0' } as unknown as string;
    expect(versionOf({ ...source('com.example.a', 'Alpha'), version: hostObject })).toBeNull();
  });

  it('serves a null version as none', () => {
    expect(versionOf({ ...source('com.example.a', 'Alpha'), version: null })).toBeNull();
  });
});

describe('getApplication', () => {
  it('attaches the descriptor to the application', () => {
    vi.mocked(get).mockReturnValue(application('com.example.a'));
    vi.mocked(getDescriptor).mockReturnValue(descriptor('com.example.a', 'Alpha'));

    const found = getApplication('com.example.a');

    expect(found?.key).toBe('com.example.a');
    expect(found?.descriptor?.title).toBe('Alpha');
  });

  it('keeps a null descriptor rather than dropping the application', () => {
    vi.mocked(get).mockReturnValue(application('com.example.bare'));
    vi.mocked(getDescriptor).mockReturnValue(null);

    expect(getApplication('com.example.bare')?.descriptor).toBeNull();
  });

  it('reports null when no such application is installed', () => {
    vi.mocked(get).mockReturnValue(null);

    expect(getApplication('com.example.gone')).toBeNull();
    expect(vi.mocked(getDescriptor)).not.toHaveBeenCalled();
  });
});

describe('listApplications', () => {
  it('attaches the descriptor of each application', () => {
    vi.mocked(list).mockReturnValue([application('com.example.a')]);
    vi.mocked(getDescriptor).mockReturnValue(descriptor('com.example.a', 'Alpha'));

    const [first] = listApplications();

    expect(first?.key).toBe('com.example.a');
    expect(first?.descriptor?.title).toBe('Alpha');
  });

  it('keeps a null descriptor rather than dropping the application', () => {
    vi.mocked(list).mockReturnValue([application('com.example.bare')]);
    vi.mocked(getDescriptor).mockReturnValue(null);

    const applications = listApplications();

    expect(applications).toHaveLength(1);
    expect(applications[0]?.descriptor).toBeNull();
  });

  it('sorts by display name, ignoring case', () => {
    vi.mocked(list).mockReturnValue([
      application('com.example.c'),
      application('com.example.a'),
      application('com.example.b'),
    ]);
    vi.mocked(getDescriptor).mockImplementation(({ key }) => {
      const titles: Record<string, string> = {
        'com.example.a': 'zeta',
        'com.example.b': 'Alpha',
        'com.example.c': 'Beta',
      };
      return descriptor(key, titles[key] ?? null);
    });

    expect(listApplications().map(displayNameOf)).toEqual(['Alpha', 'Beta', 'zeta']);
  });

  it('sorts an app without a descriptor by its key', () => {
    vi.mocked(list).mockReturnValue([application('zzz.app'), application('aaa.app')]);
    vi.mocked(getDescriptor).mockReturnValue(null);

    expect(listApplications().map((source) => source.key)).toEqual(['aaa.app', 'zzz.app']);
  });

  it('resolves the descriptor once per application', () => {
    vi.mocked(list).mockReturnValue([application('com.example.a'), application('com.example.b')]);
    vi.mocked(getDescriptor).mockReturnValue(null);

    listApplications();

    expect(vi.mocked(getDescriptor)).toHaveBeenCalledTimes(2);
  });
});
