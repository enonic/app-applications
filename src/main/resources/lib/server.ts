/**
 * Whether XP runs in DEV mode. What a schema's owner may do depends on it: XP writes the schema of
 * an application installed from a bundle through its schema service in DEV mode only, in PROD a new
 * installation is what changes it. No XP JS lib carries the mode — `RunMode` is a static read of a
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
