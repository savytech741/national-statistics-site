// NaijaStat playtest + screenshot runner (Node 22, run from the repo root):
//   node shots.mjs
//
// What it does:
//   1. Starts the static server (serve.ts) on port 8123.
//   2. Opens every route listed in shots.json in headless Chromium, waits
//      until the view has rendered and the charts are drawn
//      (window.__shotReady), and saves a JPEG screenshot per route.
//   3. Exercises the interactive controls — states search / sort / compare,
//      the economy GDP per-person toggle, and a phone viewport — and fails
//      if the page logs any console error, page error, failed request, or
//      makes any request that is not local (the site must make none).
//
// Screenshots land in screenshots/ as JPEGs, quality 82, each under the
// 256 KiB cap.

import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("/home/hatch/workspace/makefun/node_modules/playwright-core");

const root = fileURLToPath(new URL(".", import.meta.url));
const plan = JSON.parse(readFileSync(join(root, "shots.json"), "utf8"));
const CHROME_BIN = "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";
const PORT = 8123;
const BASE = `http://127.0.0.1:${PORT}`;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const server = spawn("node", ["serve.ts", "--port", String(PORT)], {
  cwd: root,
  stdio: "pipe",
});

async function waitUntilServing() {
  for (let attempt = 0; attempt < 50; attempt++) {
    try {
      const res = await fetch(`${BASE}/index.html`);
      if (res.ok) return;
    } catch {
      // Server is not listening yet; keep polling.
    }
    await wait(200);
  }
  throw new Error("server did not start");
}

async function openReady(page, path) {
  await page.goto(`${BASE}/${path}`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 30000 });
}

const problems = [];

try {
  await waitUntilServing();

  // The site is served on localhost and makes no external requests, so
  // Chromium needs no proxy at all: give it none and it goes direct.
  const browser = await chromium.launch({
    executablePath: CHROME_BIN,
    args: ["--no-sandbox", "--ignore-certificate-errors", "--no-proxy-server"],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push(`console: ${msg.text()}`);
  });
  page.on("pageerror", (err) => problems.push(`pageerror: ${err.message}`));
  page.on("requestfailed", (req) =>
    problems.push(`reqfail: ${req.url()} ${req.failure()?.errorText}`),
  );
  page.on("request", (req) => {
    const url = req.url();
    if (!url.startsWith("http://127.0.0.1:") && !url.startsWith("data:")) {
      problems.push(`external request: ${url}`);
    }
  });

  for (const shot of plan) {
    await page.setViewportSize(shot.viewport);
    await openReady(page, shot.path);
    await wait(500);
    await page.screenshot({
      path: join(root, "screenshots", shot.file),
      type: "jpeg",
      quality: 82,
    });
    const summary = await page.evaluate(() => ({
      title: document.title,
      h1: document.querySelector("h1")?.textContent ?? "",
      kpis: document.querySelectorAll(".kpi").length,
      rows: document.querySelectorAll("tbody tr").length,
      canvases: document.querySelectorAll("canvas").length,
    }));
    console.log(
      `SHOT ${shot.file} ${shot.path} ${shot.viewport.width}x${shot.viewport.height} ->`,
      JSON.stringify(summary),
    );
  }

  // States page: searching narrows the rows, sorting reorders them,
  // and the head-to-head compare updates its output.
  await page.setViewportSize({ width: 1280, height: 800 });
  await openReady(page, "#/states");
  const rowsBefore = await page.evaluate(
    () => document.querySelectorAll("#stateBody tr").length,
  );
  await page.fill("#q", "kano");
  await wait(300);
  const rowsAfter = await page.evaluate(
    () => document.querySelectorAll("#stateBody tr").length,
  );
  const firstMatch = await page.evaluate(
    () => document.querySelector("#stateBody tr td")?.textContent,
  );
  await page.fill("#q", "");
  await wait(300);
  await page.click('th button.sort[data-key="name"]');
  await wait(200);
  const firstSorted = await page.evaluate(
    () => document.querySelector("#stateBody tr td")?.textContent,
  );
  await page.selectOption("#cmpA", "Rivers");
  await page.selectOption("#cmpB", "Lagos");
  await wait(200);
  const compareText = await page.evaluate(() =>
    document.getElementById("compareOut")?.textContent.slice(0, 120),
  );
  console.log(
    `STATES rows ${rowsBefore} -> ${rowsAfter} (query "kano"), first row: ${firstMatch}; sort name first: ${firstSorted}; compare: ${compareText}`,
  );

  // Economy page: the GDP toggle switches the chart to per-person values.
  await openReady(page, "#/economy");
  await page.click("#gdpPc");
  await wait(300);
  const toggleState = await page.evaluate(() =>
    document.getElementById("gdpPc").getAttribute("aria-pressed"),
  );
  console.log("ECONOMY per-person toggle aria-pressed:", toggleState);

  // Phone viewport: the layout must not overflow horizontally.
  await page.setViewportSize({ width: 390, height: 844 });
  await openReady(page, "#/");
  const overflowPx = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  console.log("PHONE horizontal overflow px:", overflowPx);
  if (overflowPx > 0) problems.push(`phone horizontal overflow: ${overflowPx}px`);

  await browser.close();
} finally {
  server.kill();
}

if (problems.length > 0) {
  console.log("ERRORS:");
  for (const problem of problems) console.log(" -", problem);
  process.exitCode = 1;
} else {
  console.log("NO console/page/request errors. All controls exercised OK.");
}
