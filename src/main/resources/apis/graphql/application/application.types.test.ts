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

  it('serves both times as lib-app reports them, nullable strings read off the source', () => {
    expect(fields.installedTime).toMatchObject({ type: GraphQLString });
    expect(fields.installedTime.resolve).toBeUndefined();
    expect(fields.modifiedTime).toMatchObject({ type: GraphQLString });
    expect(fields.modifiedTime.resolve).toBeUndefined();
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

  it('reports an application on this node as lib-app says, and on it when lib-app says nothing', () => {
    expect(resolve('onNode', { onThisNode: true })).toBe(true);
    expect(resolve('onNode', { onThisNode: false })).toBe(false);
    expect(resolve('onNode', {})).toBe(true);
  });

  it('reports a writable schema as lib-app says and defaults to false', () => {
    expect(resolve('schemaWritable', { schemaWritable: true })).toBe(true);
    expect(resolve('schemaWritable', { schemaWritable: false })).toBe(false);
    expect(resolve('schemaWritable', {})).toBe(false);
  });

  it('no longer serves the schema flag lib-app renamed', () => {
    expect(fields).not.toHaveProperty('schema');
  });

  it('serves the empty version XP reports for an application declaring none as null', () => {
    expect(resolve('version', { version: '1.2.0' })).toBe('1.2.0');
    expect(resolve('version', { version: '0.0.0' })).toBeNull();
    expect(resolve('version', { version: null })).toBeNull();
  });
});
