import { expect, test, type Page, type Locator } from "@playwright/test";

async function sample(page: Page, slug: string) {
  const time = Date.now();
  await page.clock.install({ time: new Date(time) });
  await page.goto("/components/" + slug);
  const stage = page.locator(".stage.large");
  await expect(
    stage.locator(".scene [role=group] button").first(),
  ).toBeVisible();
  await stage.scrollIntoViewIfNeeded();
  await page.clock.pauseAt(new Date(time + 120000));
  await page.clock.runFor(80);
  const toggle = async () => {
    // Avoid consuming a variable number of frames moving the mouse.
    await stage
      .locator(".controls .demo")
      .first()
      .evaluate((n) => (n as HTMLButtonElement).click());
  };
  await toggle();
  return { stage, toggle };
}

// Measure in icon spacings so assertions hold at any preview zoom.
async function normalized(stage: Locator, marker: string) {
  return stage.evaluate((el, selector) => {
    const start = el
      .querySelector(".scene [role=group] button")!
      .getBoundingClientRect();
    const lens = el.querySelector(selector)!.getBoundingClientRect();
    return [
      (lens.left + lens.width / 2 - start.left) / start.width - 0.5,
      lens.width / start.width,
    ];
  }, marker);
}

test("Long press follows two sweeps under a continuous hold and resumes both layers", async ({
  page,
}) => {
  const { stage, toggle } = await sample(page, "long-press-navigation");
  const markers = () =>
    Promise.all(
      ["[data-highlight]", "[data-caption]"].map((k) => normalized(stage, k)),
    );
  await page.clock.runFor(784);
  await expect(stage.locator("[data-caption]")).toBeAttached();
  const first = await markers();
  // Just before the second crossing, the pill leads the magnetic title.
  expect(first[0][0] - first[1][0]).toBeGreaterThan(0.13);
  await toggle();
  await page.clock.runFor(784);
  expect(await markers()).toEqual(first);
  await toggle();
  await page.clock.runFor(944);
  const end = await markers();
  expect(end[0][0]).toBeGreaterThan(3);
  expect(end[1][0]).toBeGreaterThan(2.95);
  await page.clock.runFor(2288);
  await expect(stage.locator("[data-caption]")).toBeAttached();
  expect((await markers())[0][0]).toBeLessThan(0);
  await page.clock.runFor(1696);
  expect((await markers())[0][0]).toBeGreaterThan(3);
});

test("The liquid lens pauses halfway through a slide and can be caught there", async ({
  page,
}) => {
  const { stage, toggle } = await sample(page, "liquid-tab-bar");
  const lens = ".scene [role=group] > div[aria-hidden=true]";
  await page.clock.runFor(5792);
  const before = await normalized(stage, lens);
  expect(before[0]).toBeGreaterThan(1.8);
  expect(before[0]).toBeLessThan(2.4);
  expect(before[1]).toBeGreaterThan(1.12);
  await toggle();
  await page.clock.runFor(448);
  expect(await normalized(stage, lens)).toEqual(before);
  await toggle();
  await page.clock.runFor(112);
  const after = await normalized(stage, lens);
  expect(after[0]).toBeLessThan(before[0] - 0.15);
  const bounds = (await stage.locator(lens).boundingBox())!;
  const x = bounds.x + bounds.width / 2,
    y = bounds.y + bounds.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.clock.runFor(96);
  expect(Math.abs((await normalized(stage, lens))[0] - after[0])).toBeLessThan(
    0.01,
  );
  await page.mouse.up();
  await page.clock.runFor(560);
  expect((await normalized(stage, lens))[0]).toBeCloseTo(
    Math.round(after[0]),
    1,
  );
});
