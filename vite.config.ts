import { defineConfig } from 'vite';
import pkg from './package.json' with { type: 'json' };
import { formatVersion } from './src/version.ts';

export default defineConfig({
  base: '/fighturion/',
  plugins: [
    {
      name: 'page-version',
      transformIndexHtml: (html) =>
        html.replace('{{version}}', formatVersion(pkg.version, process.env.GITHUB_SHA)),
    },
  ],
});
