// Playtest + screenshots for NaijaStat (Node 22, run from the repo root):
//   node shots.mjs
// Serves app/ on :8123, opens each route in shots.json in headless Chromium,
// waits for window.__shotReady (view rendered + charts drawn), and saves the
// screenshot. Also exercises the states search/sort/compare, the economy
// GDP toggle, and a phone viewport, and prints any console errors, failed
// requests, or non-local requests (the site must make none).
// Screenshots land in screenshots/ as JPEGs (quality 82, under the 256 KiB cap).

import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("/home/hatch/workspace/makefun/node_modules/playwright-core");

const here = fileURLToPath(new URL(".", import.meta.url));
const shots = JSON.parse(readFileSync(join(here, "shots.json"), "utf8"));
const CHROME = "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";
const PORT = 8123;

const server = spawn("node", ["serve.ts", "--port", String(PORT)], { cwd: here, stdio: "pipe" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForServer() {
  for (let i = 0; i < 50; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/index.html`);
      if (res.ok) return;
    } catch { /* not up yet */ }
    await sleep(200);
  }
  throw new Error("server did not start");
}

const errors = [];
try {
  await waitForServer();
  // The site is served on localhost and makes no external requests, so
  // Chromium needs no proxy at all: give it none and it goes direct.
  const browser = await chromium.launch({ executablePath: CHROME, args: ["--no-sandbox", "--ignore-certificate-errors", "--no-proxy-server"] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console: ${m.text()}`); });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("requestfailed", (r) => errors.push(`reqfail: ${r.url()} ${r.failure()?.errorText}`));
  page.on("request", (r) => {
    if (!r.url().startsWith("http://127.0.0.1:") && !r.url().startsWith("data:")) {
      errors.push(`external request: ${r.url()}`);
    }
  });

  for (const shot of shots) {
    await page.setViewportSize(shot.viewport);
    await page.goto(`http://127.0.0.1:${PORT}/${shot.path}`, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => window.__shotReady === true, { timeout: 30000 });
    await sleep(500);
    await page.screenshot({ path: join(here, "screenshots", shot.file), type: "jpeg", quality: 82 });
    const info = await page.evaluate(() => ({
      title: document.title,
      h1: document.querySelector("h1")?.textContent ?? "",
      kpis: document.querySelectorAll(".kpi").length,
      rows: document.querySelectorAll("tbody tr").length,
      canvases: document.querySelectorAll("canvas").length,
    }));
    console.log(`SHOT ${shot.file} ${shot.path} ${shot.viewport.width}x${shot.viewport.height} ->`, JSON.stringify(info));
  }

  // States search narrows the rows; sort reorders them; compare updates.
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`http://127.0.0.1:${PORT}/#/states`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 30000 });
  const before = await page.evaluate(() => document.querySelectorAll("#stateBody tr").length);
  await page.fill("#q", "kano");
  await sleep(300);
  const after = await page.evaluate(() => document.querySelectorAll("#stateBody tr").length);
  const firstRow = await page.evaluate(() => document.querySelector("#stateBody tr td")?.textContent);
  await page.fill("#q", "");
  await sleep(300);
  await page.click('th button.sort[data-key="name"]');
  await sleep(200);
  const firstAlpha = await page.evaluate(() => document.querySelector("#stateBody tr td")?.textContent);
  await page.selectOption("#cmpA", "Rivers");
  await page.selectOption("#cmpB", "Lagos");
  await sleep(200);
  const compare = await page.evaluate(() => document.getElementById("compareOut")?.textContent.slice(0, 120));
  console.log(`STATES rows ${before} -> ${after} (query "kano"), first row: ${firstRow}; sort name first: ${firstAlpha}; compare: ${compare}`);

  // Economy GDP toggle switches the chart measure.
  await page.goto(`http://127.0.0.1:${PORT}/#/economy`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 30000 });
  await page.click("#gdpPc");
  await sleep(300);
  const pressed = await page.evaluate(() => document.getElementById("gdpPc").getAttribute("aria-pressed"));
  console.log("ECONOMY per-person toggle aria-pressed:", pressed);

  // Phone viewport: layout must not overflow horizontally.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`http://127.0.0.1:${PORT}/#/`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 30000 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  console.log("PHONE horizontal overflow px:", overflow);
  if (overflow > 0) errors.push(`phone horizontal overflow: ${overflow}px`);

  await browser.close();
} finally {
  server.kill();
}

if (errors.length) {
  console.log("ERRORS:");
  errors.forEach((e) => console.log(" -", e));
  process.exitCode = 1;
} else {
  console.log("NO console/page/request errors. All controls exercised OK.");
}
