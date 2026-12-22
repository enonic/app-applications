import { beforeEach, describe, expect, it } from 'vitest';

import {
  $forceInstallTarget,
  closeForceInstallConfirm,
  type ForceInstallTarget,
  openForceInstallConfirm,
} from './force-install-dialog.store';
import type { MarketRow } from './market-rows';

function marketTarget(key: string): ForceInstallTarget {
  return { kind: 'market', row: { key } as MarketRow };
}

beforeEach(() => {
  while ($forceInstallTarget.get() !== undefined) {
    closeForceInstallConfirm();
  }
});

describe('force install confirm', () => {
  it('is closed until a question is opened', () => {
    expect($forceInstallTarget.get()).toBeUndefined();
  });

  it('shows the question opened', () => {
    openForceInstallConfirm(marketTarget('com.enonic.app.booster'));

    expect($forceInstallTarget.get()).toEqual(marketTarget('com.enonic.app.booster'));
  });

  // A second refusal while the first question is open must not replace it: the first install would
  // be lost, or the yes would go to an application the operator did not read about.
  it('keeps the question on show when another is opened behind it', () => {
    openForceInstallConfirm(marketTarget('com.enonic.app.booster'));
    openForceInstallConfirm(marketTarget('com.enonic.app.fathom'));

    expect($forceInstallTarget.get()).toEqual(marketTarget('com.enonic.app.booster'));
  });

  it('shows the next question once the one on show is answered', () => {
    openForceInstallConfirm(marketTarget('com.enonic.app.booster'));
    openForceInstallConfirm(marketTarget('com.enonic.app.fathom'));

    closeForceInstallConfirm();

    expect($forceInstallTarget.get()).toEqual(marketTarget('com.enonic.app.fathom'));
  });

  it('closes once the last question is answered', () => {
    openForceInstallConfirm(marketTarget('com.enonic.app.booster'));

    closeForceInstallConfirm();

    expect($forceInstallTarget.get()).toBeUndefined();
  });

  it('stays closed when closed again', () => {
    closeForceInstallConfirm();

    expect($forceInstallTarget.get()).toBeUndefined();
  });
});
