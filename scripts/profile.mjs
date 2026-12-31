import { chromium } from "playwright";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
const settled = process.argv.includes("--settled");
const browser = await chromium.launch({
  executablePath: existsSync("/usr/bin/chromium")
    ? "/usr/bin/chromium"
    : undefined,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
  });
  const stats = [];
  for (const name of [
    "wallet-card-stack",
    "animated-activity-rings",
    "interactive-globe",
    "liquid-tab-bar",
    "interactive-scrubbable-chart",
  ]) {
    await page.goto(
      (process.env.BASE_URL || "http://localhost:3000") + "/components/" + name,
      { waitUntil: settled ? "networkidle" : "load" },
    );
    await page
      .locator(".stage.large .scene > :not(.spinner)")
      .first()
      .waitFor({ state: "attached" });
    await page.locator(".large .controls button").first().click();
    await page.waitForTimeout(400);
    const deltas = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const frames = [];
          let last = 0;
          const start = performance.now();
          function sample(t) {
            if (last) frames.push(t - last);
            last = t;
            if (t - start < 4000) requestAnimationFrame(sample);
            else resolve(frames);
          }
          requestAnimationFrame(sample);
        }),
    );
    const sorted = deltas.sort((a, b) => a - b);
    stats.push(
      "| " +
        [
          name,
          sorted.length,
          sorted[Math.floor(sorted.length * 0.5)].toFixed(1),
          sorted[Math.floor(sorted.length * 0.95)].toFixed(1),
          deltas.filter((x) => x > 25).length,
          ((1000 * sorted.length) / sorted.reduce((a, b) => a + b)).toFixed(1),
        ].join(" | ") +
        " |",
    );
  }
  const text = [
    settled
      ? "# Frame scheduling after network idle"
      : "# Frame scheduling after page load",
    "",
    "Headless Chromium " +
      browser.version() +
      " at 1280 × 900, Linux, " +
      cpus()[0].model.trim() +
      ". Each row samples four seconds of requestAnimationFrame callbacks on one production detail page after starting the demo and waiting 400 ms. Other cloud workloads can affect these results. These numbers describe browser callback cadence. They do not verify physical display refresh, GPU presentation or phone performance.",
    "",
    settled
      ? "Playback began after at least 500 ms of network inactivity. Compare the [page load sample](chromium.md)."
      : "Playback began as soon as the example was ready after page load. Compare the [network idle sample](settled.md).",
    "",
    "| Component | Intervals | Median (ms) | p95 (ms) | Over 25 ms | Mean Hz |",
    "|---|---:|---:|---:|---:|---:|",
    ...stats,
    "",
    "Run `BASE_URL=http://localhost:3000 node scripts/profile.mjs" +
      (settled ? " --settled" : "") +
      "` against a production server to repeat.",
    "",
  ].join("\n");
  mkdirSync("docs/performance-reports", { recursive: true });
  writeFileSync(
    settled
      ? "docs/performance-reports/settled.md"
      : "docs/performance-reports/chromium.md",
    text,
  );
  console.log(text);
} finally {
  await browser.close();
}
