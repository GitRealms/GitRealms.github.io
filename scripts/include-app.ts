import { cp, mkdir, readFile, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { site } from '../src/config.ts';
const source = resolve(process.argv[2] || '.software');
const pkg = JSON.parse(await readFile(resolve(source, 'package.json'), 'utf8'));
if (`v${pkg.version}` !== site.appRelease)
  throw new Error('The embedded app must match appRelease.');
const html = await readFile(resolve(source, 'dist/index.html'), 'utf8');
if (!html.includes('/app/assets/')) throw new Error('Build the app with Vite base /app/.');
await mkdir('dist', { recursive: true });
await rm('dist/app', { recursive: true, force: true });
await cp(resolve(source, 'dist'), 'dist/app', { recursive: true });
await cp(resolve(source, 'LICENSE'), 'dist/app/LICENSE');
console.log(`Embedded GitRealms ${site.appRelease} at /app/.`);
