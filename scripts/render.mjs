import { build } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { mdsvex } from 'mdsvex';
import { resolve } from 'node:path';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
await build({
  root,
  configFile: false,
  plugins: [svelte({
    extensions: ['.svelte', '.svx'],
    preprocess: mdsvex({ extensions: ['.svx'], layout: { runbook: resolve(root, 'src/lib/layouts/runbook.svelte') } }),
  })],
  resolve: { alias: { '#lib': resolve(root, 'src/lib') } },
  build: {
    ssr: 'scripts/render-entry.js', outDir: '.render',
    cssCodeSplit: false, ssrEmitAssets: true,
    rollupOptions: { output: { entryFileNames: 'entry.mjs' } },
  },
});
const { renderPage } = await import(pathToFileURL(resolve(root, '.render/entry.mjs')));
const { head, body } = renderPage();
let css = '';
for (const file of await readdir(resolve(root, '.render/assets'))) {
  if (file.endsWith('.css')) css += await readFile(resolve(root, '.render/assets', file), 'utf8');
}
await writeFile(resolve(root, 'public/kb/incidents/4471-audit/index.html'),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${head}<style>${css}</style></head><body>${body}</body></html>\n`);
console.log('Rendered the signed SVX page with its KB components and layout.');
