module.exports = Object.freeze({
  SUITE_TIMEOUT: 180000,
  generateRandomName(part) {
    return part + Math.round(Math.random() * 1000000);
  },

  // Notification messages of the section (phrases: applications.notify.*).
  applicationInstalledMessage(displayName) {
    return `${displayName} was installed`;
  },
  applicationUpdatedMessage(displayName) {
    return `${displayName} was updated`;
  },
  applicationUninstalledMessage(displayName) {
    return `${displayName} was uninstalled`;
  },
  applicationStartFailedMessage(displayName) {
    return `Could not start ${displayName}`;
  },
  applicationStopFailedMessage(displayName) {
    return `Could not stop ${displayName}`;
  },

  BROWSER_XP_TITLES: {
    XP_HOME: 'Enonic XP Home',
  },
  // Waits end as soon as their condition holds, so a long one costs a green run nothing; a short one
  // turns a slow CI runner into a red build. Start and stop of an application go to the server.
  TIMEOUT: {
    SHORT: 5000,
    MEDIUM: 10000,
    LONG: 20000,
    // An install from Enonic Market: the download, the deploy and the catalogue reload after it.
    INSTALL: 60000,
  },

  BROWSER_WIDTH: 1950,
  BROWSER_HEIGHT: 1050,

  // The one section the suite knows by name: this app's. The rail may list others; no spec names
  // them.
  EXTENSIONS: {
    APPLICATIONS: 'Applications',
  },
  // 'data-section' of the SectionMount that hosts the extension's shadow root
  SECTION_ID: {
    APPLICATIONS: 'com.enonic.xp.app.applications:applications',
  },
  // The url segment a section answers to (`config.path` of its extension descriptor): the section
  // is at '<tool url>#/<path>'.
  SECTION_PATH: {
    APPLICATIONS: 'applications',
  },
  // The Settings admin tool, relative to 'base.url'.
  SETTINGS_TOOL_PATH: 'com.enonic.xp.app.settings/main',
  // The 'Actions' toolbar of the Applications section (phrases: applications.action.*). Each button
  // is located by its aria-label, which is the label itself.
  TOOLBAR: {
    INSTALL: 'Install',
    UNINSTALL: 'Uninstall',
    START: 'Start',
    STOP: 'Stop',
  },
  // What a row shows on its right and the details header in its state button
  // (phrases: applications.state.*).
  APP_STATE: {
    STARTED: 'Started',
    STOPPED: 'Stopped',
    // A codeless application: nothing runs, so it is neither started nor stopped.
    INSTALLED: 'Installed',
  },
  // What the version cell of a row shows for an application declaring no version.
  NO_VERSION: '\u2014',
  // The state cell of a codeless application, which has no state to show.
  NO_STATE: '\u2014',
  // The first cell on the right of a row and the 'Type' field of the details
  // (phrases: applications.kind.*).
  APP_KIND: {
    SYSTEM: 'System',
    LOCAL: 'Local',
    GLOBAL: 'Global',
    VIRTUAL: 'Virtual',
  },
  LIST_MESSAGE: {
    EMPTY: 'No applications',
    NOTHING_MATCHES: 'Nothing matches the search',
  },
  DETAILS_MESSAGE: {
    SELECT_AN_ITEM: 'Select an item to see its details',
    NOT_FOUND: 'The application is no longer installed',
    FAILED: 'The application could not be loaded',
    INFO_ERROR: 'The details could not be loaded',
  },
  FILTER_FIELD: {
    STATE: 'State',
    UPGRADE: 'Upgrade available',
  },
  // The values of the 'Upgrade available' field (phrases: applications.filter.yes / no).
  FILTER_VALUE: {
    YES: 'Yes',
    NO: 'No',
  },
  INSTALL_DIALOG: {
    TITLE: 'Install applications',
    TAB: {
      MARKET: 'Enonic Market',
      UPLOAD: 'Upload',
    },
    FILTER_FIELD: {
      LICENSE: 'License',
      VENDOR: 'Vendor',
      UPGRADE: 'Upgrade available',
      INSTALLED: 'Installed',
    },
    ACTION: {
      INSTALL: 'Install',
      UPDATE: 'Update',
      INSTALLED: 'Installed',
    },
    NO_MATCHES: 'No applications matching the specified criteria',
  },
  // The 'Confirm uninstall' dialog (phrases: applications.dialog.uninstall.*).
  UNINSTALL_DIALOG: {
    TITLE: 'Confirm uninstall',
    // The checkbox between the list and the buttons whenever a virtual application is among the picked.
    ACKNOWLEDGE_ONE:
      'I understand that the descriptor and schemas of this virtual application are permanently deleted. Content of its content types stays, without a schema',
    acknowledgeMany: (count) =>
      `I understand that the descriptors and schemas of ${count} virtual applications are permanently deleted. Content of their content types stays, without a schema`,
    // The red button: 'Uninstall' for one application, 'Uninstall (5)' for several.
    uninstallButtonLabel: (count) => (count === 1 ? 'Uninstall' : `Uninstall (${count})`),
  },
  SORT_MENU_ITEM: {
    DISPLAY_NAME_ASC: 'Display name (A–Z)',
    DISPLAY_NAME_DESC: 'Display name (Z–A)',
  },
  SYSTEM_TOGGLE: {
    LABEL: 'Show system applications',
    SHOW: 'Show system applications',
    HIDE: 'Hide system applications',
  },
  // The applications XP ships, listed only while 'Show system applications' is on: a row that
  // cannot be ticked, stopped or uninstalled and shows no state.
  SYSTEM_APPS: {
    MAIN: {
      key: 'com.enonic.xp.app.main',
      displayName: 'com.enonic.xp.app.main',
    },
    // Every key the distro of xpVersion ships (its system/ directory), sorted by key: the list
    // orders them by display name, which not every one of them has.
    KEYS: [
      'com.enonic.xp.app.applications',
      'com.enonic.xp.app.main',
      'com.enonic.xp.app.settings',
      'com.enonic.xp.app.standardidprovider',
      'com.enonic.xp.app.system',
      'com.enonic.xp.app.users',
    ],
  },
  TEST_APPS: {
    SIMPLE_SITE: {
      key: 'com.enonic.uitest.simple_page',
      displayName: 'Simple Site App',
      description: 'Test application for ui-tests',
      contentTypes: ['article', 'checkbox', 'htmlarea'],
      formFragments: ['menu-item', 'select-image'],
      layouts: ['layout-25-75', 'layout-3-col'],
      mixins: ['text-area'],
      pages: ['content', 'default', 'main', 'no-regions', 'with-error'],
    },
    MY_FIRST_APP: {
      key: 'com.enonic.uitest.myfirstapp',
      displayName: 'My First App',
      description: 'Test application for creating sites',
      vendorName: 'Enonic AS',
      vendorUrl: 'http://enonic.com',
      contentTypes: ['city', 'country'],
      pages: ['country-list', 'country-region', 'first-page'],
      parts: ['city-creation', 'city-list', 'country'],
    },
    // Not deployed: downloaded into ui-tests/build/upload-apps by `:ui-tests:downloadUploadApps` and
    // uploaded through the Install dialog by applications.install.upload.spec, which uninstalls it
    // again. Neither local nor system once installed that way: global in kind, uninstallable.
    TEST_SELENIUM: {
      key: 'com.enonic.uitest.test_application',
      // The file in ui-tests/build/upload-apps, named by the artifact and its version.
      jarName: 'test-application-2.0.0-SNAPSHOT.jar',
      displayName: 'Test Selenium App',
      description: 'Test application for ui-testing',
      contentTypes: ['article', 'checkbox'],
      formFragments: ['meta-data'],
      layouts: ['centered'],
      mixins: ['meta-data'],
      // The Admin section lists an extension as '<title> (<interfaces>)'.
      adminExtensions: ['My first widget (contentstudio.contextpanel)'],
    },
    ADFS_ID_PROVIDER: {
      key: 'com.enonic.uitest.adfs_idprovider',
      displayName: 'Test ADFS ID Provider',
      description: 'Test application for ui-testing',
    },
    AUTH0_ID_PROVIDER: {
      key: 'com.enonic.uitest.auth0_idprovider',
      displayName: 'Test Auth0 ID Provider',
      description: 'Test application for ui-testing',
      contentTypes: ['article', 'checkbox'],
      formFragments: ['meta-data'],
      // The mode of its ID provider descriptor, shown in the 'ID provider applications' section.
      idProviderMode: 'MIXED',
    },
  },
  // Applications the specs install from Enonic Market, so the XP has to reach it. The latest version
  // is what the market offers for this XP version and changes with the market, so a spec compares
  // the grid with the dialog rather than with a literal.
  MARKET_APPS: {
    CHUCK_NORRIS: {
      key: 'com.enonic.app.chucknorris',
      displayName: 'Chuck Norris',
      description: 'A Chuck Norris fact widget',
      vendor: 'Enonic',
      // The free text that leaves this one application in the market list
      searchText: 'chuck',
    },
  },
});
