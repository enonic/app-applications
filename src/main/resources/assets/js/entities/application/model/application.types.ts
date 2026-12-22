export type ApplicationState = 'STARTED' | 'STOPPED';

/**
 * The state as the section shows and filters it: XP's own for an application with code, `INSTALLED`
 * for a codeless one, which runs nothing and is neither started nor stopped.
 */
export type ApplicationDisplayState = ApplicationState | 'INSTALLED';

/**
 * Where an application comes from: bundled with XP, deployed to this instance's directory, created
 * on the instance as a schema with no version, or installed into the repository — a jar with code,
 * or a codeless one declaring a version.
 */
export type ApplicationKind = 'SYSTEM' | 'LOCAL' | 'VIRTUAL' | 'GLOBAL';

export type Application = {
  key: string;
  displayName: string;
  description?: string;
  version?: string;
  /**
   * On this cluster node for an application it runs. For one it does not run (`onNode` false), the
   * state in the cluster: its bundle never starts here, so the local state would say nothing.
   */
  state: ApplicationState;
  system: boolean;
  local: boolean;
  /**
   * Owns its schema without shipping code: always started, and XP refuses to start or stop it. Its
   * descriptor and schema exist as nodes only, so XP uninstalls it, or installs over it, with `force`.
   */
  codeless: boolean;
  /**
   * Run by this cluster node. False for a global application the node's application filter
   * excludes: its bundle is installed here, but XP never starts it on this node and refuses to; a
   * stop from here reaches the whole cluster. A local, a system and a codeless application run on
   * every node.
   */
  onNode: boolean;
  /**
   * XP's Schema library writes its schema, so its descriptor, schema or icon can change after it
   * was installed: always for a codeless application, for one installed from a bundle in DEV mode or
   * where XP is configured to allow it in PROD. Never for a system or a local application.
   */
  schemaWritable: boolean;
  icon?: string;
  /** When it was last installed or created; an install over it moves the time, a schema edit does not. */
  installedTime?: string;
  /** `installedTime`, or when its schema, descriptor or icon last changed through XP's libraries, if later. */
  modifiedTime?: string;
  systemVersion?: string;
  vendorName?: string;
  vendorUrl?: string;
};

export type ApplicationItem = {
  key: string;
  name: string;
  displayName: string;
  description?: string;
};

export type AdminToolItem = ApplicationItem & { url: string };

export type AdminExtensionItem = ApplicationItem & { interfaces: readonly string[] };

export type ApiItem = ApplicationItem & { documentationUrl?: string };

export type IdProviderMode = 'LOCAL' | 'EXTERNAL' | 'MIXED';

export type IdProviderInstance = {
  key: string;
  displayName: string;
};

export type ApplicationIdProvider = {
  mode?: IdProviderMode;
  usedBy: readonly IdProviderInstance[];
};

export type ApplicationInfo = {
  contentTypes: readonly ApplicationItem[];
  mixins: readonly ApplicationItem[];
  formFragments: readonly ApplicationItem[];
  pages: readonly ApplicationItem[];
  parts: readonly ApplicationItem[];
  layouts: readonly ApplicationItem[];
  macros: readonly ApplicationItem[];
  tasks: readonly ApplicationItem[];
  adminTools: readonly AdminToolItem[];
  adminExtensions: readonly AdminExtensionItem[];
  apis: readonly ApiItem[];
  deploymentPath?: string;
  /** Only an application that declares an id provider descriptor has one. */
  idProvider?: ApplicationIdProvider;
};
