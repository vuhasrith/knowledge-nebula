// Copy the single-file Vite build to engine/template.html and check its placeholders.
import { readFileSync, writeFileSync } from 'node:fs';
const html = readFileSync('dist/index.html', 'utf8');
for (const k of ['__TITLE__', '__SEARCH__', '__KG__']) if (!html.includes(k)) throw new Error('engine build lost ' + k);
if (html.split('__KG__').length !== 2) throw new Error('__KG__ must appear once');
if (/<script[^>]+src=|<link[^>]+stylesheet[^>]+href="\.\//.test(html)) throw new Error('engine build still links local files');
writeFileSync('engine/template.html', html);
console.log('engine/template.html', html.length, 'bytes');
