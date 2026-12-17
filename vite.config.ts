import { join } from 'node:path';

import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite-plus';

const ASSETS = join(import.meta.dirname, 'src/main/resources/assets'); // UI source root
const OUT = join(import.meta.dirname, 'build/resources/main/assets'); // compiled output

export default defineConfig(({ mode }) => {
  const isProd = mode === 'production';

  const lint = {
    options: { typeAware: true, typeCheck: true },
    // Server code included: oxlint resolves it against src/main/resources/tsconfig.json, which
    // carries the XP globals and the absolute `/lib/*` paths. build/** is generated output.
    ignorePatterns: ['build/**', 'bin/**', '**/*.d.ts'],
  };

  const fmt = {
    singleQuote: true,
    sortImports: true,
    ignorePatterns: ['build/**', 'bin/**', '.github/**'],
  };

  // `vp pack` (tsdown) compiles server-side .ts (all under resources except assets/) to
  // per-file CommonJS, mirroring the tree into build/ so XP runs each file in place.
  const pack = {
    entry: [
      'src/main/resources/**/*.ts',
      '!src/main/resources/assets/**',
      '!src/main/resources/**/*.d.ts',
      '!src/main/resources/**/*.test.ts',
    ],
    root: 'src/main/resources',
    outDir: 'build/resources/main',
    format: 'cjs' as const,
    platform: 'node' as const,
    unbundle: true, // per-file output, not one bundle
    outExtensions: () => ({ js: '.js' }), // XP wants .js, not the cjs default .cjs
    deps: { neverBundle: [/^\/lib\//, /^\/apis\//] }, // absolute XP requires stay external
    target: 'es2023',
    treeshake: false, // XP calls exports.get/all at runtime — don't drop as dead
    clean: false, // must not wipe the assets output `vp build` emits here
    dts: false,
    sourcemap: false,
    report: false,
  };

  // Vitest inherits the Vite config, so `root` has to be pointed back at the repo:
  // the build root is assets/, which would hide every server-side test.
  const test = {
    root: import.meta.dirname,
    environment: 'node' as const,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    passWithNoTests: true,
    // Inlined so the react → preact/compat alias and the `@enonic/ui` double reach it: externalized,
    // it imports `react`, which is not installed.
    server: { deps: { inline: [/@enonic\/ui-kit/] } },
    // XP supplies these at runtime; under vitest they resolve to local doubles.
    alias: {
      '/lib/graphql': join(import.meta.dirname, 'src/test/mocks/lib-graphql.ts'),
      // Not XP libs, same problem: externalized CJS bypasses the react → preact/compat alias, and
      // both — reached through the entity barrels — require `react`, not installed.
      'lucide-react': join(import.meta.dirname, 'src/test/mocks/lucide-react.ts'),
      '@enonic/ui': join(import.meta.dirname, 'src/test/mocks/enonic-ui.ts'),
      '/lib/http-client': join(import.meta.dirname, 'src/test/mocks/http-client.ts'),
      '/lib/xp/admin': join(import.meta.dirname, 'src/test/mocks/lib-xp-admin.ts'),
      '/lib/xp/app': join(import.meta.dirname, 'src/test/mocks/lib-xp-app.ts'),
      '/lib/xp/auth': join(import.meta.dirname, 'src/test/mocks/lib-xp-auth.ts'),
      '/lib/xp/i18n': join(import.meta.dirname, 'src/test/mocks/lib-xp-i18n.ts'),
      '/lib/xp/io': join(import.meta.dirname, 'src/test/mocks/lib-xp-io.ts'),
      '/lib/xp/portal': join(import.meta.dirname, 'src/test/mocks/lib-xp-portal.ts'),
      '/lib/xp/schema': join(import.meta.dirname, 'src/test/mocks/lib-xp-schema.ts'),
      '/lib/xp/vhost': join(import.meta.dirname, 'src/test/mocks/lib-xp-vhost.ts'),
      '/lib/admin-extension': join(import.meta.dirname, 'src/test/mocks/lib-admin-extension.ts'),
      '/lib/admin-tool': join(import.meta.dirname, 'src/test/mocks/lib-admin-tool.ts'),
      '/lib/api': join(import.meta.dirname, 'src/test/mocks/lib-api.ts'),
      '/lib/graphql-aliases': join(import.meta.dirname, 'src/test/mocks/lib-graphql-aliases.ts'),
      '/lib/application': join(import.meta.dirname, 'src/test/mocks/lib-application.ts'),
      '/lib/server': join(import.meta.dirname, 'src/test/mocks/lib-server.ts'),
      '/lib/idprovider': join(import.meta.dirname, 'src/test/mocks/lib-idprovider.ts'),
      '/lib/macro': join(import.meta.dirname, 'src/test/mocks/lib-macro.ts'),
      '/lib/task': join(import.meta.dirname, 'src/test/mocks/lib-task.ts'),
      '/lib/webapp': join(import.meta.dirname, 'src/test/mocks/lib-webapp.ts'),
      // Real sources, not doubles: no bean behind them, so there is nothing to stand in for.
      '/lib/i18n': join(import.meta.dirname, 'src/main/resources/lib/i18n.ts'),
      '/lib/market': join(import.meta.dirname, 'src/main/resources/lib/market.ts'),
      '/apis': join(import.meta.dirname, 'src/main/resources/apis'),
    },
  };

  // @enonic/ui is Preact; alias React to preact/compat so everything shares one runtime.
  const alias = {
    react: 'preact/compat',
    'react-dom': 'preact/compat',
    'react-dom/client': 'preact/compat',
    'react/jsx-runtime': 'preact/jsx-runtime',
  };

  return {
    root: ASSETS,
    plugins: [tailwindcss()],
    resolve: { alias, dedupe: ['preact', 'preact/compat'] },
    // Default would be <root>/node_modules/.vite — inside the resources tree, which
    // processResources then copies into the jar.
    cacheDir: join(import.meta.dirname, 'node_modules/.vite'),
    base: './', // relative asset URLs — served under the extension's own path
    build: {
      outDir: OUT,
      emptyOutDir: false, // shared with `vp pack` output — don't clear it
      target: 'es2023',
      minify: isProd,
      sourcemap: !isProd,
      rollupOptions: {
        // The host loads this with `import()`, so it stays one ES module entry.
        input: { '_static/main': join(ASSETS, 'js/main.ts') },
        // ! Without this the entry's exports are dropped — an app build assumes nothing
        // ! imports the entry, and the host would load an inert module.
        preserveEntrySignatures: 'strict' as const,
        output: {
          format: 'es',
          entryFileNames: '[name].js', // _static/main → _static/main.js
          chunkFileNames: '_static/chunks/[name]-[hash].js',
          assetFileNames: '_static/[name][extname]', // the stylesheet → _static/main.css
        },
      },
    },
    lint,
    fmt,
    pack,
    test,
  };
});
