import { build } from 'vite';
import { cp, readFile, writeFile } from 'node:fs/promises';
import react from '@vitejs/plugin-react';
import tailwind from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url));
for (const name of ['unihelp', 'smartpos', 'codeward']) {
  const root = path.join(here, name);
  await build({
    configFile: false, root, base: './', plugins: [react()],
    css: { postcss: { plugins: [tailwind({ content: [root + '/index.html', root + '/src/**/*.{js,jsx}'], darkMode: 'class', theme: { extend: {} } }), autoprefixer()] } },
    build: { outDir: path.join(here, '../demos', name), emptyOutDir: true, sourcemap: false }
  });
}

const crmDest=path.join(here,'../demos/crm');
await cp(path.join(here,'crm'),crmDest,{recursive:true});
await cp(path.join(here,'shared/banner.css'),path.join(crmDest,'banner.css'));
await writeFile(path.join(crmDest,'banner.js'),(await readFile(path.join(here,'shared/banner.js'),'utf8')).replace("import './banner.css';",''));
