import type { Notify } from '../../../shared/host';
import type { ForceInstallTarget } from './force-install-dialog.store';
import { runMarketInstall } from './install-market-application';
import { runJarUpload } from './upload-applications';

/** What the question names: the market's display name, or the jars by file name. */
export function forceInstallTargetName(target: ForceInstallTarget): string {
  return target.kind === 'market'
    ? target.row.displayName
    : target.files.map(({ name }) => name).join(', ');
}

/** The install core refused, sent again with `force` once the operator has agreed. */
export function runForceInstall(target: ForceInstallTarget, notify: Notify): Promise<void> {
  return target.kind === 'market'
    ? runMarketInstall(target.row, notify, { force: true })
    : runJarUpload(target.files, notify, { force: true });
}
