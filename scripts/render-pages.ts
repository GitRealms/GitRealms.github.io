import { mkdir, writeFile } from 'node:fs/promises';
import { renderDocument } from '../src/render.ts';
await mkdir('en', { recursive: true });
await writeFile('index.html', renderDocument('it'));
await writeFile('en/index.html', renderDocument('en'));
