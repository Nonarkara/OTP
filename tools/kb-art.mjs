#!/usr/bin/env node
// Generate the knowledge-base panel art from tools/kb-spec.json.
// Art is text-free by contract: every caption is composited in HTML.
//   node tools/kb-art.mjs <batchIndex> [outDir]
// Batches are groups of 8 panels so generation runs server-side in parallel.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const spec = JSON.parse(readFileSync(join(ROOT, 'tools/kb-spec.json'), 'utf8'));
const outDir = process.argv[3] || '/tmp/kbgen/art';
const batch = Number(process.argv[2] || 0);
mkdirSync(outDir, { recursive: true });

const panels = spec.chapters.flatMap((c) => c.panels.map((p) => ({ ...p, chapter: c.no })));
// KB_IDS=c4p4,c8p4 regenerates named panels instead of a batch.
const ids = process.env.KB_IDS ? process.env.KB_IDS.split(',') : null;
const jobs = ids ? panels.filter((p) => ids.includes(p.id))
  : batch === 0 ? [spec.hero] : panels.slice((batch - 1) * 8, batch * 8);
if (!jobs.length) { console.error('no jobs for batch', batch); process.exit(1); }

const requests = jobs.map((p) => ({
  prompt: spec.style + ' ' + p.prompt + spec.negative,
  aspect_ratio: p.aspect || '4:3',
  area: '2K',
  n: 1,
  output_format: 'jpeg',
  output_file: (p.id || 'hero') + '.jpg',
  ...(p.reference ? { reference_images: [{ url: '__REF__', mime_type: 'image/jpeg' }] } : {}),
}));

// Upload any reference the batch needs.
for (const p of jobs) {
  if (!p.reference) continue;
  const refPath = join('/tmp/kbgen', p.reference);
  if (!existsSync(refPath)) { console.error('missing reference', refPath); process.exit(1); }
  const up = JSON.parse(execFileSync('mcode-tools', ['upload_temp_url', refPath], { encoding: 'utf8' }));
  for (const r of requests) {
    if (r.reference_images) r.reference_images[0].url = up.temp_url;
  }
}

const reqFile = join(outDir, `req-${batch}.json`);
writeFileSync(reqFile, JSON.stringify({ requests }, null, 1));
const res = JSON.parse(execFileSync('mcode-tools',
  ['connector', 'call', 'connector__matrix__generate_image', '--args-file', reqFile],
  { encoding: 'utf8', maxBuffer: 1 << 26 }));

if (res.total_failed) { console.error(JSON.stringify(res.failed_items, null, 1)); process.exit(1); }
const map = {};
for (const it of res.success_items) map[it.file_name] = it.node_id;
writeFileSync(join(outDir, `nodes-${batch}.json`), JSON.stringify(map, null, 1));

for (const [file, node] of Object.entries(map)) {
  const url = JSON.parse(execFileSync('mcode-tools', ['get_asset_url', node], { encoding: 'utf8' })).download_url;
  const dest = join(outDir, file);
  execFileSync('curl', ['-s', '-o', dest, url]);
  console.log(file, node, execFileSync('shasum', ['-a', '256', dest], { encoding: 'utf8' }).slice(0, 12));
}
