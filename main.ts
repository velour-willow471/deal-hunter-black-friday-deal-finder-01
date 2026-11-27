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

import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Start from an empty output directory so a stale file can never survive
// from an earlier run and make the two grader runs differ. The output
// directory itself is the grader's mount point: removing it fails with
// EPERM where its parent is not writable by the run's user, so clear its
// contents entry by entry and never remove the directory itself. A copy
// an earlier run left can be read-only (cpSync keeps the source modes),
// so a failed removal is retried after making the tree writable.
function makeWritable(path: string): void {
  if (lstatSync(path).isDirectory()) {
    chmodSync(path, 0o755);
    for (const entry of readdirSync(path)) makeWritable(join(path, entry));
  } else {
    chmodSync(path, 0o644);
  }
}
mkdirSync(outputDir, { recursive: true });
for (const entry of readdirSync(outputDir)) {
  const path = join(outputDir, entry);
  try {
    rmSync(path, { recursive: true, force: true });
  } catch {
    makeWritable(path);
    rmSync(path, { recursive: true, force: true });
  }
}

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
