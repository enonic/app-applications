import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { notificationListPhrases, themeSwitcherPhrases, uiKitPhrases } from '@enonic/ui-kit';
import { comparePhrases, type Phrases } from '@enonic/ui-utils';
import { describe, expect, it } from 'vite-plus/test';

const BUNDLE = join(__dirname, '../../../../i18n/phrases.properties');

function readBundle(): Phrases {
  const phrases: Record<string, string> = {};

  for (const line of readFileSync(BUNDLE, 'utf8').split('\n')) {
    const separator = line.indexOf('=');
    if (line.startsWith('#') || separator === -1) {
      continue;
    }
    phrases[line.slice(0, separator).trim()] = line.slice(separator + 1).trim();
  }

  return phrases;
}

// The app renders no theme switcher and no toast stack: the host owns both.
const rendered: Phrases = Object.fromEntries(
  Object.entries(uiKitPhrases).filter(
    ([key]) => !(key in themeSwitcherPhrases) && !(key in notificationListPhrases),
  ),
);

describe('phrases.properties against the kit', () => {
  it('carries every label the kit renders here, placeholders and all', () => {
    expect(comparePhrases(rendered, readBundle())).toEqual({
      missing: [],
      placeholderMismatch: [],
    });
  });
});
