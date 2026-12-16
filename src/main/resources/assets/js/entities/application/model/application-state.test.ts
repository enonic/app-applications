import { describe, expect, it } from 'vitest';

import { displayStateOf } from './application-state';

describe('displayStateOf', () => {
  it("shows an application with code in XP's own state", () => {
    expect(displayStateOf({ state: 'STARTED', codeless: false })).toBe('STARTED');
    expect(displayStateOf({ state: 'STOPPED', codeless: false })).toBe('STOPPED');
  });

  // Nothing runs for a codeless application, and XP neither starts nor stops it.
  it('shows a codeless application as installed, whatever state XP reports', () => {
    expect(displayStateOf({ state: 'STARTED', codeless: true })).toBe('INSTALLED');
    expect(displayStateOf({ state: 'STOPPED', codeless: true })).toBe('INSTALLED');
  });
});
