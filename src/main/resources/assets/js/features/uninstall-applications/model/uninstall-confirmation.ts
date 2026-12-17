import { type Application, applicationKindOf } from '../../../entities/application';

type KindFields = Pick<Application, 'system' | 'local' | 'codeless' | 'version'>;

/**
 * Whether the application exists as nodes only, with no jar to reinstall it from, so that the
 * uninstall takes its schema and data for good: what the confirmation marks and has acknowledged.
 * A codeless application installed from a jar is not one, as its jar brings it back.
 */
export function isVirtualApplication(application: KindFields): boolean {
  return applicationKindOf(application) === 'VIRTUAL';
}
