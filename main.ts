// The Glasshouse Atlas — make.fun hand-in program (Node standard library only).
// Copies the static game/ beside this file to /output (or MAKEFUN_OUTPUT_DIR
// outside the grader) and writes dossier.json there with buildDossier from
// the vendored make.fun library, under the scorer's caps. Screenshots live
// in screenshots/ as JPEG files (the first by name is the cover) and are
// copied to the output screenshots/ directory; a stray *.jpg.b64 file, if
// present, is decoded back to .jpg instead.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  for (const name of readdirSync(join(here, 'screenshots')).sort()) {
    if (name.startsWith('.')) continue;
    if (name.endsWith('.jpg.b64')) {
      const b64 = readFileSync(join(here, 'screenshots', name), 'utf8');
      writeFileSync(join(out, 'screenshots', name.slice(0, -'.b64'.length)), Buffer.from(b64, 'base64'));
    } else {
      cpSync(join(here, 'screenshots', name), join(out, 'screenshots', name));
    }
  }
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier.json written to ${join(out, 'dossier.json')}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
