// Gobble Gallop's hand-in program: copies the game and its screenshots into
// the grading output directory and writes the dossier the kit's library
// builds from them. Node 22 standard library only, no network, no secrets.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));

function outputDir(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  if (override !== undefined && override !== '') return override;
  return '/output';
}

function handIn(): void {
  const out = outputDir();
  mkdirSync(out, { recursive: true });
  cpSync(join(REPO_ROOT, 'game'), join(out, 'game'), { recursive: true });
  cpSync(join(REPO_ROOT, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  const dossier = buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(out, 'dossier.json'), dossier);
}

handIn();
