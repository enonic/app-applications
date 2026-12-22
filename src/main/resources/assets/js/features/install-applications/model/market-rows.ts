import type { Application } from '../../../entities/application';
import type { MarketApplication } from '../../../entities/market';
import { matchesEveryWord } from '../../../shared/filter';

/** What this instance can do with a market entry: install it, update it, or nothing. */
export type MarketRowStatus = 'install' | 'update' | 'installed' | 'ahead';

export type MarketRow = {
  key: string;
  displayName: string;
  description?: string;
  iconUrl?: string;
  pageUrl?: string;
  license?: string;
  vendor?: string;
  availableVersion: string;
  installedVersion?: string;
  downloadUrl: string;
  sha512?: string;
  status: MarketRowStatus;
};

export function toMarketRow(application: MarketApplication): MarketRow {
  return {
    key: application.key,
    displayName: application.displayName,
    description: application.description,
    iconUrl: application.iconUrl,
    pageUrl: application.pageUrl,
    license: application.license,
    vendor: application.vendor,
    availableVersion: application.latest.version,
    installedVersion: application.installedVersion,
    downloadUrl: application.latest.downloadUrl,
    sha512: application.latest.sha512,
    status: rowStatus(application),
  };
}

/**
 * Whether the row has a button at all: one on the latest version has nothing to do, and one ahead of the
 * market would be downgraded by the only thing on offer.
 */
export function canInstall({ status }: MarketRow): boolean {
  return status === 'install' || status === 'update';
}

/**
 * Why core refuses to install the market version over an installed application: it is deployed
 * locally, or this cluster node does not run it. The button is there but disabled, and says which.
 */
export type UpdateBlock = 'local' | 'offNode';

const UPDATE_BLOCK_LABEL_KEYS: Record<UpdateBlock, string> = {
  local: 'applications.details.localNoUpdate',
  offNode: 'applications.details.offNodeNoUpdate',
};

// ! Core refuses a global install over a local application from any node, and refuses any install
// ! on a node whose application filter excludes the application: an update of an installed one is
// ! the one install the section can see coming. A local application runs on every node, so the two
// ! never meet; local is named first all the same, since that refusal is the older and the wider.
export function updateBlockOf({
  local,
  onNode,
}: Pick<Application, 'local' | 'onNode'>): UpdateBlock | undefined {
  if (local) {
    return 'local';
  }
  return onNode ? undefined : 'offNode';
}

export function updateBlockLabelKey(block: UpdateBlock): string {
  return UPDATE_BLOCK_LABEL_KEYS[block];
}

/** The installed applications whose market row shows an update it cannot apply, by key, with why. */
export function updateBlocksOf(
  applications: readonly Pick<Application, 'key' | 'local' | 'onNode'>[],
): ReadonlyMap<string, UpdateBlock> {
  const blocks = new Map<string, UpdateBlock>();
  for (const application of applications) {
    const block = updateBlockOf(application);
    if (block !== undefined) {
      blocks.set(application.key, block);
    }
  }
  return blocks;
}

/** Whether an update crosses a major version — the one case worth asking about, since behaviour may change. */
export function isMajorUpdate({ installedVersion, availableVersion }: MarketRow): boolean {
  if (installedVersion == null) {
    return false;
  }

  return majorOf(availableVersion) > majorOf(installedVersion);
}

/** Updates first, then by display name with the key breaking ties. */
export function sortMarketRows(rows: readonly MarketRow[]): MarketRow[] {
  return [...rows].sort((a, b) => {
    const byGroup = updateRank(a) - updateRank(b);
    if (byGroup !== 0) {
      return byGroup;
    }

    const byName = a.displayName.localeCompare(b.displayName, undefined, { sensitivity: 'base' });
    return byName !== 0 ? byName : a.key.localeCompare(b.key);
  });
}

/**
 * Display name and description, word by word, over the loaded catalogue. ? The key is left out, unlike
 * the section's own search: an application is picked off the market by its advertised name.
 */
export function searchMarketRows(rows: readonly MarketRow[], query: string): MarketRow[] {
  return rows.filter(({ displayName, description }) =>
    matchesEveryWord(query, [displayName, description]),
  );
}

// *
// * Internal
// *

// ! `updateAvailable` and `installedAhead` are resolved server-side against the installed
// ! applications, so no version comparison belongs here.
function rowStatus(application: MarketApplication): MarketRowStatus {
  if (application.installedVersion == null) {
    return 'install';
  }
  if (application.updateAvailable) {
    return 'update';
  }

  return application.installedAhead ? 'ahead' : 'installed';
}

function updateRank({ status }: MarketRow): number {
  return status === 'update' ? 0 : 1;
}

function majorOf(version: string): number {
  return Number.parseInt(version.split('.')[0] ?? '', 10);
}
