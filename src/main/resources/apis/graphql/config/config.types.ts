import { GraphQLBoolean, GraphQLString, nonNull, type GraphQLType } from '/lib/graphql';

import { generator } from '../schema/generator';

/**
 * What a standalone tool would have inlined into its own page as a JSON island. This section has no
 * page of its own — the shell renders it and the module is imported into that page — so the only
 * moment this app's server code runs is a request to its own endpoint. Hence a root field.
 */
export const ConfigType: GraphQLType = generator.createObjectType({
  name: 'Config',
  description: "Values the section needs from its own application's context.",
  fields: {
    appId: {
      type: nonNull(GraphQLString),
      description: 'This application, not the shell hosting it.',
    },
    appVersion: {
      type: nonNull(GraphQLString),
    },
    vhostsEnabled: {
      type: nonNull(GraphQLBoolean),
      description:
        'Whether this instance maps virtual hosts, in which case an internal path is not reachable from the page the section is mounted to.',
    },
    devMode: {
      type: nonNull(GraphQLBoolean),
      description:
        'Whether XP runs in DEV mode. Whether that lets the schema of an application be written is `schemaWritable` on the application: XP decides, from the mode and its own configuration.',
    },
    eventsUrl: {
      type: nonNull(GraphQLString),
      description: 'The admin events hub api; `client.js` under it is the client to import.',
    },
    serverAppUrl: {
      type: nonNull(GraphQLString),
      description:
        "XP core's application api, as a base url the caller joins its own path to (`start`, `install`).",
    },
  },
});
