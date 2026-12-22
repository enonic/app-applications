/**
 * Whether XP runs in DEV mode. No XP JS lib carries the mode — `RunMode` is a static read of a
 * system property — hence the bean.
 */

type IsDevModeHandler = {
  execute(): boolean;
};

export function isDevMode(): boolean {
  return __.newBean<IsDevModeHandler>(
    'com.enonic.xp.app.applications.lib.server.IsDevModeHandler',
  ).execute();
}
