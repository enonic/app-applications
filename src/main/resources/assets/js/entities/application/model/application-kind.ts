import type { Application, ApplicationKind } from './application.types';

const KIND_LABEL_KEYS: Record<ApplicationKind, string> = {
  SYSTEM: 'applications.kind.system',
  LOCAL: 'applications.kind.local',
  VIRTUAL: 'applications.kind.virtual',
  GLOBAL: 'applications.kind.global',
};

/**
 * The kind an application's own flags make it. System before local, as the icon badge orders them;
 * a codeless application is virtual only while it declares no version — one installed from a jar
 * declares one, and is as global as an application with code.
 */
export function applicationKindOf({
  system,
  local,
  codeless,
  version,
}: Pick<Application, 'system' | 'local' | 'codeless' | 'version'>): ApplicationKind {
  if (system) {
    return 'SYSTEM';
  }
  if (local) {
    return 'LOCAL';
  }
  if (codeless && version === undefined) {
    return 'VIRTUAL';
  }
  return 'GLOBAL';
}

export function applicationKindLabelKey(kind: ApplicationKind): string {
  return KIND_LABEL_KEYS[kind];
}
