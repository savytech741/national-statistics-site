// NaijaStat — Nigeria in Numbers. Entry program (Node 22, standard library only).
//
// The site itself is plain static files in app/ beside this file: index.html,
// style.css, data.js and main.js, with no build step and no network request.
// This program hands the entry in: it copies app/ and screenshots/ into the
// output directory and writes output/dossier.json, the summary the judge
// reads (screenshots, first-load files and bytes, and the source outline),
// using the vendored make.fun library. vendor/makefun-frontend.ts is the
// kit's copy, unchanged: the scorer rebuilds the dossier with its own copy
// and requires the two to match byte for byte.
//
// Run it locally to check the output the grader will see:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the site itself while developing with:
//   node serve.ts        (then open http://localhost:8080)

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Copy the site, then the screenshots. Screenshots are real renders of the
// site's own code (see shots.json for the views and viewports): desktop
// overview, desktop economy, desktop states table, and the overview at a
// phone's size (390 x 844).
mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The scorer's caps (from the kit's gate): at most 4 screenshots, each at
// most 256 KiB; app/ at most 993 files and directories and 16 MiB in all;
// dossier text capped at 160 KiB. The dossier call below enforces the same
// limits up front so a bad entry fails here, loudly, instead of at the gate.
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log(`NaijaStat handed in: app/ + screenshots/ + dossier.json written to ${out}`);
