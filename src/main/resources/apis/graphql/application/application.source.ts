import {
  get,
  getDescriptor,
  list,
  type Application,
  type ApplicationDescriptor,
} from '/lib/xp/app';

// TODO: Fold `codeless`, `onThisNode`, `schemaWritable` and `installedTime` into `Application` once
// `@enonic-types/lib-app` 8.2 is published: XP 8.2 always serializes them, the 8.1 types only lack them.
export type ApplicationSource = Application & {
  descriptor: ApplicationDescriptor | null;
  codeless?: boolean;
  onThisNode?: boolean;
  schemaWritable?: boolean;
  installedTime?: string | null;
};

export function displayNameOf(source: ApplicationSource): string {
  const title = source.descriptor?.title;
  return title != null && title.length > 0 ? title : source.key;
}

// ! XP never reports a missing version as null: a codeless application created without one, or a
// ! bundle without `Bundle-Version`, answers `Version.emptyVersion`, which lib-app writes as a Java
// ! `Version` host object that stringifies to `0.0.0`. Hence `String(...)` rather than `===`, and
// ! the empty version served as none. A declared `0.0.0` is the same thing to XP itself — core reads
// ! it as declaring none (`ApplicationHelper.versionMismatch`) — so there is nothing to tell apart.
const EMPTY_VERSION = '0.0.0';

/** The version the application declares, `null` where it declares none. */
export function versionOf(source: ApplicationSource): string | null {
  if (source.version == null) {
    return null;
  }

  const version = String(source.version);
  return version === EMPTY_VERSION ? null : version;
}

export function getApplication(key: string): ApplicationSource | null {
  const application = get({ key });
  if (application == null) {
    return null;
  }

  return { ...application, descriptor: getDescriptor({ key }) };
}

export function listApplications(): ApplicationSource[] {
  return list()
    .map((application) => ({
      ...application,
      descriptor: getDescriptor({ key: application.key }),
    }))
    .sort(byDisplayName);
}

// *
// * Helpers
// *

function byDisplayName(a: ApplicationSource, b: ApplicationSource): number {
  return displayNameOf(a).localeCompare(displayNameOf(b), undefined, { sensitivity: 'base' });
}
