import { GraphQLString } from '/lib/graphql';
import { describe, expect, it } from 'vitest';

import { ApplicationType } from './application.types';

// The lib-graphql double returns the builder's params as a plain object; a real type is opaque Java.
const { fields } = ApplicationType as unknown as { fields: Record<string, { resolve?: unknown }> };

describe('ApplicationType', () => {
  it('serves the system version range as lib-app reports it, a nullable string read off the source', () => {
    expect(fields.systemVersion).toMatchObject({ type: GraphQLString });
    expect(fields.systemVersion.resolve).toBeUndefined();
  });

  it('no longer serves the bounds that lose whether each is inclusive', () => {
    expect(fields).not.toHaveProperty('minSystemVersion');
    expect(fields).not.toHaveProperty('maxSystemVersion');
  });
});

// The flag is read off what lib-app serializes. The 8.1 types lack it, so a source may carry none,
// and only an explicit `true` counts.
describe('ApplicationType flags', () => {
  const resolve = (field: string, source: object): unknown => {
    const resolver = fields[field]?.resolve as ((env: { source: object }) => unknown) | undefined;
    return resolver?.({ source });
  };

  it('reports a codeless application and defaults to false', () => {
    expect(resolve('codeless', { codeless: true })).toBe(true);
    expect(resolve('codeless', { codeless: false })).toBe(false);
    expect(resolve('codeless', {})).toBe(false);
  });

  it('no longer serves the schema flag lib-app renamed', () => {
    expect(fields).not.toHaveProperty('schema');
  });
});
