import {
  get,
  getDescriptor,
  list,
  type Application,
  type ApplicationDescriptor,
} from '/lib/xp/app';

// TODO: Fold `codeless` into `Application` once `@enonic-types/lib-app` 8.2 is published: XP 8.2
// always serializes it, the 8.1 types only lack it.
export type ApplicationSource = Application & {
  descriptor: ApplicationDescriptor | null;
  codeless?: boolean;
};

export function displayNameOf(source: ApplicationSource): string {
  const title = source.descriptor?.title;
  return title != null && title.length > 0 ? title : source.key;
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
