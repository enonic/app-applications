import { isLocalApplication } from '/lib/application';
import { GraphQLBoolean, GraphQLString, nonNull, type GraphQLType } from '/lib/graphql';

import { generator } from '../schema/generator';
import { type ApplicationSource, displayNameOf, versionOf } from './application.source';

export const ApplicationStateType: GraphQLType = generator.createEnumType({
  name: 'ApplicationState',
  description: 'Whether the application bundle is currently running.',
  values: ['STARTED', 'STOPPED'],
});

export const ApplicationType: GraphQLType = generator.createObjectType({
  name: 'Application',
  description: 'An application installed on this XP instance.',
  fields: {
    key: {
      type: nonNull(GraphQLString),
    },
    displayName: {
      type: nonNull(GraphQLString),
      description: 'Descriptor title, falling back to the key when the app declares none.',
      // TODO: Localize through titleI18nKey once the i18n bundle of the target app is read.
      resolve: (env: { source: ApplicationSource }) => displayNameOf(env.source),
    },
    description: {
      type: GraphQLString,
      resolve: (env: { source: ApplicationSource }) => env.source.descriptor?.description,
    },
    version: {
      type: GraphQLString,
      description:
        'The version the application declares. Null where it declares none: XP reports the empty version `0.0.0` for a codeless application created without one.',
      resolve: (env: { source: ApplicationSource }) => versionOf(env.source),
    },
    state: {
      type: nonNull(ApplicationStateType),
      resolve: (env: { source: ApplicationSource }) => (env.source.started ? 'STARTED' : 'STOPPED'),
    },
    system: {
      type: nonNull(GraphQLBoolean),
      description: 'True for an application bundled with the platform.',
    },
    local: {
      type: nonNull(GraphQLBoolean),
      description:
        "True for an application installed from this instance's deploy directory. XP refuses to uninstall one.",
      resolve: (env: { source: ApplicationSource }) =>
        isLocalApplication({ application: env.source.key }),
    },
    codeless: {
      type: nonNull(GraphQLBoolean),
      description:
        'True for an application that owns its schema without shipping any code. It is always started, and XP refuses to start or stop it; it uninstalls, or installs over, with `force` only.',
      resolve: (env: { source: ApplicationSource }) => env.source.codeless === true,
    },
    onNode: {
      type: nonNull(GraphQLBoolean),
      description:
        "True for an application this cluster node runs. False for a global application the node's application filter excludes: its bundle is installed here, but XP keeps it stopped and refuses to start it on this node. A local, a system and a codeless application run on every node.",
      // An XP that serializes no such flag lists only the applications it runs, so only an explicit
      // `false` counts.
      resolve: (env: { source: ApplicationSource }) => env.source.onThisNode !== false,
    },
    installedTime: {
      type: GraphQLString,
      description:
        "When the application was last installed or created. An install over it moves the time; a change of its schema, descriptor or icon through XP's Schema and App libraries leaves it.",
    },
    modifiedTime: {
      type: GraphQLString,
      description:
        "When the application was last installed or created, or its schema, descriptor or icon last changed through XP's Schema and App libraries, whichever is later. Equal to installedTime until the first change.",
    },
    systemVersion: {
      type: GraphQLString,
      description:
        'The platform versions the application accepts, as the OSGi range XP reports it: `[8.1.0,9.0.0)`, or a bare `8.1.0` when the descriptor names no upper bound.',
    },
    vendorName: {
      type: GraphQLString,
      resolve: (env: { source: ApplicationSource }) => env.source.descriptor?.vendorName,
    },
    vendorUrl: {
      type: GraphQLString,
      resolve: (env: { source: ApplicationSource }) => env.source.descriptor?.vendorUrl,
    },
    url: {
      type: GraphQLString,
      resolve: (env: { source: ApplicationSource }) => env.source.descriptor?.url,
    },
  },
});
