import { chromium } from "playwright";
import { existsSync, readFileSync } from "node:fs";

// Detect dead air after Play inside the example. Exclude the external Play
// button and hint, which update even if a component fails to animate.
const names = JSON.parse(readFileSync("src/names.json", "utf8"));
const browser = await chromium.launch({
  executablePath: existsSync("/usr/bin/chromium")
    ? "/usr/bin/chromium"
    : undefined,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 1250 },
  });
  page.on("pageerror", (e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
  await page.goto(
    (process.env.BASE_URL || "http://localhost:3000") +
      "/?limit=" +
      names.length,
  );
  await page.waitForFunction(
    (n) => document.querySelectorAll(".tile").length === n,
    names.length,
  );
  const samples = {};
  for (let offset = 0; offset < names.length; offset += 9) {
    await page
      .locator("article")
      .nth(offset)
      .evaluate((el) => el.scrollIntoView({ block: "start" }));
    await page.waitForFunction(
      (i) =>
        Array.from(document.querySelectorAll(".tile"))
          .slice(i, i + 9)
          .every((tile) => tile.querySelector(".scene > :not(.spinner)")),
      offset,
    );
    await page.waitForTimeout(650);
    const result = await page.evaluate(async (i) => {
      const tiles = Array.from(document.querySelectorAll(".tile .stage")).slice(
        i,
        i + 9,
      );
      const elapsed = {};
      const observers = [];
      const events = new AbortController();
      for (const tile of tiles) {
        const scene = tile.querySelector(".scene");
        const id = tile.dataset.id;
        const start = performance.now();
        const capture = () => {
          elapsed[id] ??= Math.round(performance.now() - start);
        };
        const observer = new MutationObserver(capture);
        observer.observe(scene, {
          attributes: true,
          childList: true,
          characterData: true,
          subtree: true,
        });
        observers.push(observer);
        scene.addEventListener("animationstart", capture, {
          once: true,
          signal: events.signal,
        });
        tile.querySelector(".controls .demo").click();
      }
      await new Promise((resolve) => setTimeout(resolve, 1150));
      events.abort();
      observers.forEach((observer) => observer.disconnect());
      for (const tile of tiles) {
        elapsed[tile.dataset.id] ??= tile.querySelector("canvas")
          ? "canvas"
          : "inspect";
        tile.querySelector(".controls .demo").click();
      }
      return elapsed;
    }, offset);
    Object.assign(samples, result);
  }
  const rows = names.map((name, i) => ({ name, ms: samples[i] }));
  console.table(rows);
  console.log(
    "No DOM or CSS signal within the sampling window",
    rows.filter((row) => row.ms === "inspect").map((row) => row.name),
  );
  console.log(
    "Canvas examples require a separate pixel check",
    rows.filter((row) => row.ms === "canvas").map((row) => row.name),
  );
} finally {
  await browser.close();
}
