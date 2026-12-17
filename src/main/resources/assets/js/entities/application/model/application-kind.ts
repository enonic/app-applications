import type { Application, ApplicationKind } from './application.types';

const KIND_LABEL_KEYS: Record<ApplicationKind, string> = {
  SYSTEM: 'applications.kind.system',
  LOCAL: 'applications.kind.local',
  VIRTUAL: 'applications.kind.virtual',
  GLOBAL: 'applications.kind.global',
};

/**
 * The kind an application's own flags make it. System before local, should XP ever set both;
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

/**
 * Whether the application's schema, descriptor or icon can change after it was installed, which is
 * when its modification time says more than its install time. A virtual application is edited
 * through XP's descriptor and schema services whatever the mode; a global one is written by the
 * schema service in DEV mode only, in PROD a new installation is what changes it; a local or a
 * system application is read-only.
 */
export function hasEditableSchema(kind: ApplicationKind, devMode: boolean): boolean {
  return kind === 'VIRTUAL' || (kind === 'GLOBAL' && devMode);
}
