// Deal Hunter — the hand-in program (Node 22, standard library only).
//
// The site itself is plain static files under app/ (index.html, one CSS file,
// and ES modules: deals.js holds the checked deals, filters.js the filter and
// sort rules, render.js the DOM building, main.js the wiring). This program
// copies app/ and screenshots/ from beside this file into the output
// directory and writes dossier.json there, the summary the judge reads, using
// the vendored make.fun library (vendor/makefun-frontend.ts, unchanged).
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Run it twice: both runs must write the same bytes.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Start from an empty output directory so a stale file can never survive
// from an earlier run and make the two grader runs differ.
rmSync(outputDir, { recursive: true, force: true });
mkdirSync(outputDir, { recursive: true });

cpSync(join(repoRoot, "app"), join(outputDir, "app"), { recursive: true });

const shotsDir = join(repoRoot, "screenshots");
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outputDir, "screenshots"), { recursive: true });
} else {
  mkdirSync(join(outputDir, "screenshots"), { recursive: true });
}

// The caps match the scorer's gate: at most 4 screenshots of 256 KiB each,
// at most 993 files / 16 MiB under app/, dossier text capped at 160 KiB.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
