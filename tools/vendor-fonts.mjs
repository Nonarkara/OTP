#!/usr/bin/env node
// tools/vendor-fonts.mjs — vendor the two house families into the package.
//
// The pages used to pull Prompt and Jost from fonts.googleapis.com. That sent
// every visitor's IP to a third party, and Thai government networks block
// Google Fonts often enough that the Director-General could read the site in
// fallback faces while report.pdf was rendered in the real ones. The same
// "zero dependencies" claim in the README was false while a CDN was in the
// critical path.
//
// This vendors the woff2 files the Google CSS API serves, keeps only the
// subsets the package actually uses (latin, thai, latin-ext), writes the
// @font-face rules to app/public/fonts/fonts.css with local paths, and is
// idempotent: running it again re-downloads nothing that is already there.
//
// usage: node tools/vendor-fonts.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PKG = path.resolve(HERE, '..');
const OUT = path.join(PKG, 'app/public/fonts');

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const FAMILIES = [
  { name: 'Prompt', query: 'Prompt:wght@400;500;600;700;800', subsets: ['thai', 'latin'] },
  { name: 'Jost', query: 'Jost:wght@400;500;600;700', subsets: ['latin', 'latin-ext'] },
];

fs.mkdirSync(OUT, { recursive: true });

let css = `/* Vendored house faces: Prompt (Thai) and Jost (Latin), served from this package.
   Regenerate with: node tools/vendor-fonts.mjs — never edit by hand.
   Source: Google Fonts css2 API, SIL Open Font License 1.1. */\n`;
const files = [];

for (const fam of FAMILIES) {
  const url = `https://fonts.googleapis.com/css2?family=${fam.query}&display=swap`;
  const res = await fetch(url, { headers: { 'user-agent': UA } });
  if (!res.ok) { console.error(`FONT FAIL: ${url} -> ${res.status}`); process.exit(1); }
  const sheet = await res.text();

  // The API labels each block with the subset it serves: /* thai */, /* latin */ ...
  const blocks = sheet.split(/\/\*\s*([a-z-]+)\s*\*\//).slice(1);
  for (let i = 0; i < blocks.length; i += 2) {
    const subset = blocks[i];
    const body = blocks[i + 1];
    if (!fam.subsets.includes(subset)) continue;
    const weight = /font-weight:\s*(\d+)/.exec(body)?.[1];
    const remote = /url\((https:\/\/[^)]+\.woff2)\)/.exec(body)?.[1];
    if (!weight || !remote) continue;
    const file = `${fam.name.toLowerCase()}-${weight}-${subset}.woff2`;
    const target = path.join(OUT, file);
    if (!fs.existsSync(target)) {
      const font = await fetch(remote, { headers: { 'user-agent': UA } });
      if (!font.ok) { console.error(`FONT FAIL: ${remote} -> ${font.status}`); process.exit(1); }
      fs.writeFileSync(target, Buffer.from(await font.arrayBuffer()));
      console.log(`wrote fonts/${file} (${fs.statSync(target).size} bytes)`);
    }
    css += body
      .replace(/url\(https:\/\/[^)]+\.woff2\)/, `url(/fonts/${file})`)
      .trim() + '\n';
  }
}

fs.writeFileSync(path.join(OUT, 'fonts.css'), css);
console.log(`wrote fonts/fonts.css (${fs.statSync(path.join(OUT, 'fonts.css')).size} bytes)`);
console.log(`${files.length ? files.length : ''}faces vendored — no runtime request leaves this package.`);
