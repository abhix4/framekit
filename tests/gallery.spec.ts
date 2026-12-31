import { test, expect } from "@playwright/test";
import names from "../src/names.json";

test("discover, save, revisit, filter and use the keyboard", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".scene").first()).toBeVisible();
  await expect(page.locator("h1 sup")).toHaveText(String(names.length));
  await page.getByRole("searchbox").fill("wallet");
  await expect(page.locator("article").first()).toContainText(
    "Wallet Card Stack",
  );
  await page
    .locator("article")
    .first()
    .getByRole("button", { name: /Save component/ })
    .click();
  await page.getByLabel("Saved components").click();
  // The filtered gallery and the Saved view can both have exactly one card.
  await expect(page).toHaveURL(/\/favorites$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Saved");
  await expect(page.locator("article")).toHaveCount(1);
  await page.reload();
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByLabel("Remove from saved Wallet Card Stack").click();
  await expect(page.getByText("No saved components")).toBeVisible();
  await page.keyboard.press("Control+k");
  await page.getByLabel("Find components").fill("rotary dial");
  await page.getByLabel("Find components").press("Enter");
  await expect(page.locator("h1")).toHaveText("Interactive Rotary Dial");
  await page
    .getByRole("link", { name: "Components", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Cards", exact: true }).click();
  await expect(page.locator(".tile small").first()).toHaveText("Cards");
  await page.getByRole("button", { name: "List view" }).click();
  await expect(page.locator(".collection")).toHaveClass(/rows/);
  await page.getByRole("button", { name: "Sort and filter" }).click();
  await page.getByRole("button", { name: "Name A–Z" }).click();
  const titles = await page.locator(".caption strong").allTextContents();
  expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b)));
});
test("phone viewport, live settings, syntax, download and fullscreen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(
    "/components/wallet-card-stack?color=22aa77&speed=0.5&threshold=46",
  );
  await expect(page.getByLabel("Accent", { exact: true })).toHaveValue(
    "#22aa77",
  );
  await expect(page.getByLabel("Playback speed")).toHaveValue("0.5");
  await expect(page.getByRole("slider", { name: "Threshold" })).toHaveValue(
    "46",
  );
  await page.getByLabel("Fullscreen", { exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Code", exact: true }).click();
  await expect(page.locator(".shiki")).toContainText(
    "function WalletCardStack",
  );
  const download = page.waitForEvent("download");
  await page.getByLabel("Download source").click();
  expect((await download).suggestedFilename()).toBe("WalletCardStack.tsx");
  await page.getByRole("button", { name: "Usage", exact: true }).click();
  await expect(page.locator(".code pre")).toContainText("threshold={46}");
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.locator(".code pre")).toContainText("speed={1}");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
});
test("playground, custom easing and persistent theme", async ({ page }) => {
  await page.goto("/playground");
  await page
    .getByLabel("Select component")
    .selectOption("animated-activity-rings");
  await page.getByLabel("X1", { exact: true }).fill("0.4");
  await expect(page.locator(".terminal pre")).toContainText("ease={[0.4");
  await page.getByLabel("Toggle theme").click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByLabel("Select component")).toHaveValue(
    "animated-activity-rings",
  );
  await page.getByRole("link", { name: "Docs", exact: true }).click();
  await page.getByRole("link", { name: "Installation guide" }).click();
  await expect(page.locator("h1")).toHaveText("Installation");
});
test("audio plays, seeks and pauses", async ({ page }) => {
  await page.goto("/components/expandable-music-player");
  const scene = page.locator(".large .scene");
  await scene.getByLabel("Play track").click();
  await expect(scene.getByLabel("Pause track")).toBeVisible();
  await scene.getByLabel("Expand player").click();
  const seek = scene.getByLabel("Seek");
  await expect(seek).toHaveAttribute("max", "16");
  await scene.getByLabel("Pause track").click();
  await seek.fill("7");
  await expect
    .poll(() =>
      scene
        .locator("audio")
        .evaluate((el) => (el as HTMLAudioElement).currentTime),
    )
    .toBeCloseTo(7, 1);
  await scene.getByLabel("Play track").click();
  await seek.press("End");
  await expect(scene.getByLabel("Play track")).toBeVisible();
});
test("all published examples render, enter and leave demo mode without runtime exceptions", async ({
  page,
}) => {
  test.setTimeout(240000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const load = page.getByRole("button", { name: "Load more", exact: true });
  for (let i = 12; i < names.length; i += 12) await load.click();
  const tiles = page.locator(".tile");
  await expect(tiles).toHaveCount(names.length);
  await page.setViewportSize({ width: 1366, height: 1550 });
  const titles = await tiles.locator(".caption strong").allTextContents();
  expect(titles.sort()).toEqual([...names].sort());
  for (let offset = 0; offset < names.length; offset += 9) {
    await tiles
      .nth(offset)
      .evaluate((el) => el.scrollIntoView({ block: "start" }));
    await page.waitForFunction(
      (i) =>
        Array.from(document.querySelectorAll(".tile"))
          .slice(i, i + 9)
          .every((tile) =>
            tile.querySelector(".scene > :not(.spinner):not(style)"),
          ),
      offset,
    );
    for (const label of ["Pause", "Play"]) {
      await tiles.evaluateAll(
        (nodes, i) =>
          nodes
            .slice(i, i + 9)
            .forEach((tile) =>
              tile.querySelector<HTMLButtonElement>(".controls .demo")!.click(),
            ),
        offset,
      );
      await page.waitForFunction(
        ({ offset, label }) =>
          Array.from(document.querySelectorAll(".tile"))
            .slice(offset, offset + 9)
            .every((tile) =>
              tile
                .querySelector(".controls .demo")
                ?.getAttribute("aria-label")
                ?.startsWith(label + " "),
            ),
        { offset, label },
      );
      if (label === "Pause") await page.waitForTimeout(2400);
    }
  }
  expect(errors).toEqual([]);
});
