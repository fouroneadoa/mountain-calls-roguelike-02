// Hand-in program: copies game/ and screenshots/ to the output directory
// and writes dossier.json with make.fun's game library, unchanged.
// Output goes to MAKEFUN_OUTPUT_DIR, falling back to OUT_DIR. Node stdlib only.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || process.env.OUT_DIR;
if (!out) throw new Error('MAKEFUN_OUTPUT_DIR or OUT_DIR must be set');
mkdirSync(out, { recursive: true });

for (const part of ['game', 'screenshots']) {
  const src = join(here, part);
  if (!existsSync(src)) throw new Error(`missing ${part}/`);
  cpSync(src, join(out, part), { recursive: true });
}

// The dossier must be byte-identical to what the gate rebuilds, so the caps
// here are exactly the competition's caps.
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log('dossier.json written:', dossier.length, 'bytes');
