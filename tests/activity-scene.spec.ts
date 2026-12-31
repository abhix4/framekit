import { test, expect, type Page } from "@playwright/test";

async function launch(page: Page, slug: string, phone = false) {
  const start = new Date("2026-03-01T12:00:00Z");
  await page.clock.install({ time: start });
  await page.goto("/components/" + slug);
  const stage = page.locator(".stage.large");
  if (phone)
    await page.getByRole("button", { name: "Phone", exact: true }).click();
  await stage.scrollIntoViewIfNeeded();
  await expect(stage.locator(".scene button").first()).toBeVisible();
  await expect(stage).not.toHaveClass(/still/);
  await page.clock.pauseAt(new Date(+start + 90000));
  const toggle = () =>
    stage
      .locator(".demo")
      .first()
      .evaluate((el) => (el as HTMLButtonElement).click());
  return { stage, toggle };
}

test("A grabbed activity ring follows half a scrub and stays put through the next demo cycle", async ({
  page,
}) => {
  const { stage, toggle } = await launch(page, "animated-activity-rings");
  const ring = stage.getByRole("button", { name: "Replay activity rings" });
  const read = () =>
    ring
      .locator("circle[stroke-linecap=round]")
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).strokeDasharray));
  const rest = await read();
  await toggle();
  await page.clock.runFor(650);
  const rect = await ring.boundingBox();
  if (!rect) throw Error("Missing activity rings");
  const x = rect.x + rect.width * 0.5,
    y = rect.y + rect.height * 0.13;
  await page.mouse.move(x, y);
  await page.mouse.down();
  try {
    await page.clock.runFor(48);
    const start = await read();
    expect(start).toBeGreaterThan(0.5 * rest);
    await page.mouse.move(x - rect.width * 0.375, y, { steps: 4 });
    await page.clock.runFor(64);
    const half = await read();
    expect(Math.abs((start - half) / rest - 0.5)).toBeLessThan(0.02);
    await page.clock.runFor(3000);
    expect(await read()).toBeCloseTo(half, 3);
    await page.mouse.move(x, y);
    await page.clock.runFor(64);
    expect(await read()).toBeCloseTo(start, 2);
  } finally {
    await page.mouse.up();
  }
  await page.clock.runFor(1200);
  expect(await read()).toBeCloseTo(rest, 3);
});

test("The phone vitals pulse pauses mid-flight, continues, then hands off to direct scrubbing", async ({
  page,
}) => {
  const { stage, toggle } = await launch(
    page,
    "interactive-scrubbable-chart",
    true,
  );
  const slider = stage.getByRole("slider");
  const dot = stage.locator('[data-vital="3"]');
  const y = () => dot.evaluate((el) => parseFloat(getComputedStyle(el).cy));
  const rest = await y();
  await toggle();
  await page.clock.runFor(1010);
  await toggle();
  await page.clock.runFor(64);
  const held = await y();
  expect(held).toBeGreaterThan(rest + 14);
  await page.clock.runFor(3100);
  expect(await y()).toBeCloseTo(held, 3);
  await toggle();
  await page.clock.runFor(236);
  expect(await y()).toBeLessThan(rest);
  await page.clock.runFor(950);
  const box = await slider.boundingBox();
  if (!box) throw Error("Missing chart");
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.5);
  await page.mouse.down();
  try {
    await page.mouse.move(box.x + box.width / 8, box.y + box.height / 2, {
      steps: 4,
    });
    await page.clock.runFor(48);
    const x = () =>
      slider
        .locator("[data-marker]")
        .evaluate((el) => parseFloat(getComputedStyle(el).cx));
    expect(await x()).toBeCloseTo(28, 0);
    await page.clock.runFor(2100);
    expect(await x()).toBeCloseTo(28, 0);
  } finally {
    await page.mouse.up();
  }
  await page.clock.runFor(440);
  await expect(slider).toHaveAttribute("aria-valuenow", "1");
});
