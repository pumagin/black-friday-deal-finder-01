// Black Friday Deal Finder entry (Node 22, standard library only).
//
// The site lives in app/ beside this file: plain static files (index.html,
// styles.css, and ES modules for the deal data, verdict math and rendering)
// with no build step and no network loads. This program hands it in: it
// copies app/ and screenshots/ into the output directory and writes
// dossier.json there with the vendored make.fun library, which the scorer
// re-derives byte for byte from the same files.
//
// vendor/makefun-frontend.ts is the kit's copy, unchanged.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Start from a clean output directory so a stale file from an earlier run
// can never leak into the handed-in entry. Empty the directory's contents
// instead of removing the directory itself: the grader mounts /output as a
// volume, and removing a mount point fails with EBUSY.
mkdirSync(out, { recursive: true });
for (const name of readdirSync(out)) {
  rmSync(join(out, name), { recursive: true, force: true });
}

cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });

mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Caps matching the scorer's gate: the dossier text is capped at 160 KiB,
// at most 4 screenshots of at most 256 KiB each, app/ at most 993 files
// and directories and 16 MiB in all.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
