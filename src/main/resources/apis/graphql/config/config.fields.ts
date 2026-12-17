import type { GraphQLFields } from '/lib/graphql';
import { isDevMode } from '/lib/server';
import { apiUrl } from '/lib/xp/portal';
import { isEnabled } from '/lib/xp/vhost';

import { ConfigType } from './config.types';

export const configQueryFields: GraphQLFields = {
  config: {
    type: ConfigType,
    description: "The section's own configuration, read in this application's context.",
    resolve: () => ({
      appId: app.name,
      appVersion: app.version,
      vhostsEnabled: isEnabled(),
      devMode: isDevMode(),
      eventsUrl: apiUrl({ api: 'admin:events' }),
      serverAppUrl: apiUrl({ api: 'server:app' }),
    }),
  },
};
