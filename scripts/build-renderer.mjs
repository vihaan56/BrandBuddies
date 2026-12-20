import { build } from 'vite';
import { readFile, rename, writeFile } from 'node:fs/promises';

const template = await readFile('dist/index.html', 'utf8');
await build({
  configFile: false,
  esbuild: { jsx: 'automatic' },
  publicDir: false,
  ssr: { noExternal: ['react-router', 'react-router-dom', 'lucide-react', 'cookie', 'set-cookie-parser'] },
  define: { __PAGE_TEMPLATE__: JSON.stringify(template) },
  build: {
    ssr: 'src/render.jsx',
    outDir: 'server/generated',
    rollupOptions: { output: { inlineDynamicImports: true, entryFileNames: 'render.js' } },
  },
});
// Vercel serves static index.html before checking rewrites for the homepage.
if (process.env.VERCEL) {
  await rename('dist/index.html', 'dist/admin-shell.html');
  await writeFile('dist/admin-shell.html', template.replace('index, follow', 'noindex, nofollow'));
}
