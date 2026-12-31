import { expect, test, type Page } from "@playwright/test";

async function specimen(page: Page, slug: string) {
  const origin = Date.now();
  await page.clock.install({ time: new Date(origin) });
  await page.goto("/components/" + slug);
  const stage = page.locator(".stage.large");
  await stage.scrollIntoViewIfNeeded();
  await expect(stage.locator(".scene button").first()).toBeVisible();
  await expect(stage).not.toHaveClass(/still/);
  await page.clock.pauseAt(new Date(origin + 180000));
  const toggle = () =>
    stage
      .locator(".demo")
      .first()
      .evaluate((el) => (el as HTMLButtonElement).click());
  return { stage, toggle };
}

test("Both post swipes cross the center without committing the abandoned side", async ({
  page,
}) => {
  const { stage, toggle } = await specimen(page, "swipe-reaction-picker");
  const share = stage.getByRole("button", { name: "Share", exact: true });
  const heart = stage.getByRole("button", { name: "Like", exact: true });
  const x = () =>
    share.evaluate(
      (el) =>
        new DOMMatrix(
          getComputedStyle(el.parentElement!.parentElement!).transform,
        ).e,
    );
  await toggle();
  // The first plateau spans frames 166–174, starting the clip at frame 105.
  await page.clock.runFor(1083);
  expect(await x()).toBeCloseTo((164 * 284) / 800, 1);
  await page.clock.runFor(1117);
  expect(await x()).toBeLessThan(-61);
  await toggle();
  await page.clock.runFor(64);
  const held = await x();
  await page.clock.runFor(1500);
  expect(await x()).toBeCloseTo(held, 2);
  await toggle();
  await page.clock.runFor(1550);
  expect(await x()).toBeGreaterThan(55);
  await page.clock.runFor(1100);
  expect(await x()).toBeLessThan(-53);
  await expect(share).toHaveAttribute("aria-pressed", "false");
  await expect(heart).toHaveAttribute("aria-pressed", "false");
});

test("A paused sequence keeps its remaining delay when playback speed changes", async ({
  page,
}) => {
  const { stage, toggle } = await specimen(page, "stepper");
  const value = stage.locator(".scene [aria-live=polite] span").last();
  await toggle();
  await page.clock.runFor(420);
  await expect(value).toHaveText("4");
  await toggle();
  await page.getByLabel("Playback speed").selectOption("0.5", { force: true });
  await page.clock.runFor(1000);
  await expect(value).toHaveText("4");
  await toggle();
  await page.clock.runFor(160);
  await expect(value).toHaveText("4");
  await page.clock.runFor(170);
  await expect(value).toHaveText("5");
});

test("The battery indicator tracks a partial pull and reverses without a tap", async ({
  page,
}) => {
  const { stage, toggle } = await specimen(page, "dynamic-island");
  const island = stage.locator(".scene button");
  const height = () =>
    island.evaluate((el) => parseFloat(getComputedStyle(el).height));
  await toggle();
  await page.clock.runFor(365);
  const initial = await height();
  expect(initial).toBeGreaterThan(52);
  expect(initial).toBeLessThan(71);
  const b = (await island.boundingBox())!;
  const x = b.x + b.width / 2,
    y = b.y + b.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.clock.runFor(96);
  const atContact = await height();
  const unit = (await stage.locator(".scene").boundingBox())!.width / 320;
  await page.mouse.move(x, y + 26 * unit);
  await page.clock.runFor(64);
  expect(Math.abs((await height()) - atContact - 83 / 3)).toBeLessThan(1.5);
  await page.clock.runFor(800);
  await page.mouse.move(x, y);
  await page.clock.runFor(128);
  expect(Math.abs((await height()) - atContact)).toBeLessThan(1);
  await page.mouse.up();
  await page.clock.runFor(1000);
  expect(await height()).toBeCloseTo(43, 0);
  await expect(island).toHaveAttribute("aria-expanded", "false");
});

test("Wallet handoff retains the visible pass through pause and a new grab", async ({
  page,
}) => {
  const { stage, toggle } = await specimen(page, "wallet-card-stack");
  const pass = stage.getByRole("button", { name: /Framebank/ });
  const transform = () =>
    pass.evaluate((n) => new DOMMatrix(getComputedStyle(n).transform).e);
  await toggle();
  await page.clock.runFor(448);
  await toggle();
  await page.clock.runFor(48);
  const start = await transform();
  expect(start).toBeLessThan(-30);
  await page.clock.runFor(1400);
  expect(await transform()).toBeCloseTo(start, 3);
  await toggle();
  await page.clock.runFor(112);
  expect(await transform()).toBeLessThan(start - 2);
  const b = (await pass.boundingBox())!;
  const x = b.x + b.width / 2,
    y = b.y + b.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.clock.runFor(32);
  const held = await transform();
  await page.clock.runFor(1700);
  expect(await transform()).toBeCloseTo(held, 3);
  await page.mouse.move(x + 29, y);
  await page.clock.runFor(48);
  expect(await transform()).toBeGreaterThan(held + 4);
  await page.mouse.up();
});
