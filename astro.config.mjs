import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import { runnerImport } from 'vite';

const oldestSupportedBrowsers = ['safari16.4', 'ios16.4', 'chrome111', 'edge111', 'firefox121'];

const root = fileURLToPath(new URL('.', import.meta.url));
const sassModulesPath = fileURLToPath(new URL('./src/config/sass-modules.ts', import.meta.url));
const {
  module: { sassModules },
  dependencies,
} = await runnerImport(sassModulesPath, { root, resolve: { tsconfigPaths: true } });

const SASS_MODULE_SCHEME = 'sass-module:';
const withoutScheme = (name) => name.replace(SASS_MODULE_SCHEME, '');

const sassModuleImporter = {
  canonicalize: (name) =>
    Object.hasOwn(sassModules, withoutScheme(name))
      ? new URL(`${SASS_MODULE_SCHEME}${withoutScheme(name)}`)
      : null,
  load: ({ pathname }) => ({ contents: sassModules[pathname], syntax: 'scss' }),
};

const restartWhenSassModulesChange = {
  name: 'restart-when-sass-modules-change',
  hooks: {
    'astro:config:setup': ({ addWatchFile }) => {
      [sassModulesPath, ...dependencies].forEach((file) => addWatchFile(file));
    },
  },
};

export default defineConfig({
  site: 'https://davefunk.net',
  integrations: [restartWhenSassModulesChange],
  vite: {
    build: { target: oldestSupportedBrowsers, cssTarget: oldestSupportedBrowsers },
    css: {
      preprocessorOptions: {
        scss: { loadPaths: ['src/styles'], importers: [sassModuleImporter] },
      },
    },
  },
});
