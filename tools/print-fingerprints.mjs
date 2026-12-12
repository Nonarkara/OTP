import { createHash } from 'node:crypto';
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const manifestPath = resolve(root, 'app/print-fingerprints.json');
export const printJobs = {
  report: { pdf: 'report.pdf', build: 'tools/build-pdf.sh',
    extra: ['app/public/chart.js', 'app/data/briefing.json'] },
  deck: { pdf: 'otp-dg-deck.pdf', build: 'tools/build-deck-pdf.sh', extra: [] },
  tap: { pdf: 'app/public/tap-guide.pdf', build: 'tools/build-pdf.sh tap',
    extra: ['app/public/tap-model.js'] },
};

export function printFingerprints(name) {
  const { pdf, extra } = printJobs[name];
  const page = `app/public/${name}.html`;
  const html = readFileSync(resolve(root, page), 'utf8');
  const linked = [...html.matchAll(/(?:<link[^>]+rel="stylesheet"[^>]+href|<script[^>]+src)="(\/[^"]+)"/g)]
    .map((match) => 'app/public' + match[1]);
  return Object.fromEntries([page, ...linked, ...extra, pdf].map((path) => [
    path, createHash('sha256').update(readFileSync(resolve(root, path))).digest('hex'),
  ]));
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const name = process.argv[2];
  const fingerprints = JSON.parse(readFileSync(manifestPath, 'utf8'));
  fingerprints[name] = printFingerprints(name);
  writeFileSync(manifestPath, JSON.stringify(fingerprints, null, 2) + '\n');
}
