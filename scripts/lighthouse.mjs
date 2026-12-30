// Fails when any page drops below its score or weight budget (mobile settings).
import { spawn } from "node:child_process";
import { launch } from "chrome-launcher";
import lighthouse from "lighthouse";

const ORIGIN = "http://localhost:8791";
const MAX_KB = 80;
// Lab timing is noisy on shared CI machines; everything else is deterministic.
const MIN = { performance: 95, accessibility: 100, "best-practices": 100, seo: 100 };

const server = spawn("pnpm", ["exec", "wrangler", "dev", "--port", "8791"], {
  detached: true,
  stdio: "ignore",
});
const chrome = await launch({
  chromePath: process.env.CHROMIUM_PATH,
  chromeFlags: ["--headless=new", "--no-sandbox"],
});

try {
  for (let i = 0; i < 60; i += 1) {
    if (await fetch(ORIGIN).then((r) => r.ok, () => false)) break;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  const audit = (path) =>
    lighthouse(ORIGIN + path, {
      port: chrome.port,
      onlyCategories: Object.keys(MIN),
      logLevel: "error",
    });

  // The first run also pays for starting the browser and local server.
  await audit("/");

  let failed = false;
  for (const path of ["/", "/about", "/contact", "/privacy"]) {
    const { lhr } = await audit(path);
    const kb = Math.round(lhr.audits["total-byte-weight"].numericValue / 1024);
    const scores = Object.fromEntries(
      Object.keys(MIN).map((id) => [id, Math.round(lhr.categories[id].score * 100)])
    );
    const ok = kb <= MAX_KB && Object.entries(MIN).every(([id, min]) => scores[id] >= min);
    failed ||= !ok;
    const ms = (id) => `${Math.round(lhr.audits[id].numericValue)} ms`;
    console.log(
      ok ? "pass" : "FAIL",
      path,
      JSON.stringify(scores),
      `${kb} KB, LCP ${ms("largest-contentful-paint")}, blocking ${ms("total-blocking-time")}`
    );
  }
  process.exitCode = failed ? 1 : 0;
} finally {
  await chrome.kill();
  process.kill(-server.pid);
}
