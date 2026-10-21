import { ForceRequiredError, installApplication } from '../../../entities/application';
import { marketLoadSettled } from '../../../entities/market';
import type { Notify } from '../../../shared/host';
import { openForceInstallConfirm } from './force-install-dialog.store';
import { beginInstall, endInstall, isInstalling } from './install.store';
import { canInstall, isMajorUpdate, type MarketRow } from './market-rows';

export type MarketInstallOptions = {
  /** Install over what exists as nodes only — the answer to the question the first try raised. */
  force?: boolean;
};

/** What a press of a row's button amounts to. */
export type MarketInstallIntent = 'ignore' | 'confirm' | 'install';

/**
 * Whether a press installs, asks first, or is not a press at all. ? It answers rather than acts because the
 * confirmation is a view of the install dialog: the row asked about is one that dialog already holds, so
 * nothing outside it has to keep that row anywhere.
 */
export function marketInstallIntent(row: MarketRow): MarketInstallIntent {
  if (!canInstall(row) || isInstalling(row.key)) {
    return 'ignore';
  }

  return isMajorUpdate(row) ? 'confirm' : 'install';
}

/**
 * Installs the row, leaving it installing until the catalogue caught up. ? It waits rather than reloads:
 * core publishes INSTALLED before it answers, so `market.service` has the reload out well before this
 * returns and asking for one here would be a second call to Enonic Market.
 *
 * Core refusing without `force` — the application in place is codeless, or its schema was modified
 * after it was installed — releases the row and puts the question to the operator instead; a yes
 * runs this again with the flag.
 */
export async function runMarketInstall(
  row: MarketRow,
  notify: Notify,
  { force = false }: MarketInstallOptions = {},
): Promise<void> {
  beginInstall(row.key, row.downloadUrl);

  const result = await installApplication(
    {
      displayName: row.displayName,
      url: row.downloadUrl,
      sha512: row.sha512,
      updating: row.status === 'update',
      force,
    },
    notify,
  );

  if (result.isOk()) {
    await marketLoadSettled();
  }

  endInstall(row.key);

  if (result.isErr() && result.error instanceof ForceRequiredError) {
    openForceInstallConfirm({ kind: 'market', row });
  }
}
