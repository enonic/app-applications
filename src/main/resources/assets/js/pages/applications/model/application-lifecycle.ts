import type { Application } from '../../../entities/application';
import { $config } from '../../../shared/config';

// A codeless application is always started: XP refuses to start or stop one, so neither is offered.
export function isStartable(application: Application): boolean {
  return application.state === 'STOPPED' && !application.codeless;
}

export function isStoppable(application: Application): boolean {
  return (
    application.state === 'STARTED' &&
    !application.system &&
    !application.codeless &&
    !isOwnApplication(application)
  );
}

// XP throws for a local application, so an enabled button could only ever fail. A codeless one is
// uninstallable: XP wants `force` for it, which the confirmation supplies.
export function isUninstallable(application: Application): boolean {
  return !application.system && !application.local && !isOwnApplication(application);
}

function isOwnApplication({ key }: Application): boolean {
  return key === $config.get()?.appId;
}
