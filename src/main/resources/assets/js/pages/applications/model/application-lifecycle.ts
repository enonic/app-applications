import type { Application } from '../../../entities/application';
import { $config } from '../../../shared/config';

// A codeless application is always started: XP refuses to start or stop one, so neither is offered.
// Nor is a start for an application this node does not run: XP refuses to start a global application
// from a node whose application filter excludes it. A stop goes through from any node and reaches
// the whole cluster, and the state of such an application is the cluster's, so one running elsewhere
// is stoppable from here like anywhere else.
export function isStartable(application: Application): boolean {
  return application.state === 'STOPPED' && !application.codeless && application.onNode;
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
// uninstallable: XP wants `force` for it, which the confirmation supplies. An application this node
// does not run is uninstallable all the same: its bundle is installed here, and the uninstall reaches
// the whole cluster.
export function isUninstallable(application: Application): boolean {
  return !application.system && !application.local && !isOwnApplication(application);
}

function isOwnApplication({ key }: Application): boolean {
  return key === $config.get()?.appId;
}
