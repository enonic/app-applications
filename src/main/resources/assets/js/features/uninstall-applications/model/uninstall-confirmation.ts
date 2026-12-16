import { type Application, applicationKindOf } from '../../../entities/application';

/**
 * How the confirmation lists an application: by display name, with the key beside it for a virtual
 * application — the key is what the operator types back, and what tells one apart where several
 * share a title. A virtual application titled by its key alone is listed by the key once.
 */
export function uninstallTargetLabel(
  application: Pick<
    Application,
    'key' | 'displayName' | 'system' | 'local' | 'codeless' | 'version'
  >,
): string {
  const { key, displayName } = application;

  if (applicationKindOf(application) !== 'VIRTUAL' || displayName === key) {
    return displayName;
  }

  return `${displayName} (${key})`;
}

/**
 * What is typed back before the button enables: the count of several applications, as for any
 * batch; the key of one virtual application, which exists as nodes only and has no jar to
 * reinstall it from; nothing for one application of any other kind, which is a click away.
 */
export function uninstallExpectation(
  applications: readonly Pick<Application, 'key' | 'system' | 'local' | 'codeless' | 'version'>[],
): string | number | null {
  if (applications.length > 1) {
    return applications.length;
  }

  const [application] = applications;

  return application !== undefined && applicationKindOf(application) === 'VIRTUAL'
    ? application.key
    : null;
}
