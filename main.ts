// Honest Friday — the program that hands the site in (Node 22, standard
// library only). It assembles the submission output from this repository:
//
//   app/          -> /output/app          (the static deal finder)
//   screenshots/  -> /output/screenshots  (real renders of the site)
//   dossier.json  -> /output/dossier.json (screenshots + source, written by
//                    the vendored make.fun library so the scorer can verify
//                    it byte for byte)
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The run is deterministic: same input files, same output bytes, so the
// grader's two runs agree. Nothing here touches the network.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const appDir = join(repoRoot, "app");
const shotsDir = join(repoRoot, "screenshots");

function fail(message) {
  throw new Error(`main.ts: ${message}`);
}

function checkInputs() {
  if (!existsSync(join(appDir, "index.html"))) fail("app/index.html is missing");
  if (!existsSync(shotsDir)) fail("screenshots/ is missing");
  const shots = readdirSync(shotsDir)
    .filter((name) => !name.startsWith("."))
    .filter((name) => statSync(join(shotsDir, name)).isFile());
  if (shots.length < 3 || shots.length > 4) {
    fail(`screenshots/ must hold 3 or 4 images, found ${shots.length}`);
  }
  for (const name of shots) {
    if (!/\.(png|jpe?g)$/i.test(name)) fail(`screenshot ${name} is not a PNG or JPEG`);
    if (statSync(join(shotsDir, name)).size > 262144) fail(`screenshot ${name} is over 256 KiB`);
  }
}

checkInputs();

mkdirSync(outputDir, { recursive: true });
cpSync(appDir, join(outputDir, "app"), { recursive: true });
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
cpSync(shotsDir, join(outputDir, "screenshots"), { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
