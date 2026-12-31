import { test, expect } from "@playwright/test";

test("Card fan follows the projected hinge, holds a paused frame, then resumes in place", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-01-01T01:00:00Z") });
  await page.goto("/components/stack-transition");
  const stage = page.locator(".stage.large");
  const plate = stage.locator("[data-depth='0']");
  await expect(plate).toBeVisible();
  const position = () =>
    plate.evaluate((el) => {
      const matrix = new DOMMatrix(getComputedStyle(el).transform);
      return [matrix.e, matrix.f];
    });
  await page.clock.pauseAt(new Date("2026-01-01T01:10:00Z"));
  const toggle = () =>
    stage
      .locator(".controls button")
      .first()
      .evaluate((el) => (el as HTMLButtonElement).click());
  await toggle();
  await page.clock.runFor(1300);
  const [x, y] = await position();
  expect(x).toBeGreaterThan(135);
  expect(x).toBeLessThan(144);
  expect(y).toBeGreaterThan(95);
  expect(y).toBeLessThan(111);
  await toggle();
  await page.clock.runFor(80);
  const paused = await position();
  await page.clock.runFor(600);
  expect(await position()).toEqual(paused);
  await toggle();
  await page.clock.runFor(300);
  const [after] = await position();
  expect(after).toBeGreaterThan(paused[0] + 1);
  expect(after).toBeLessThan(paused[0] + 11);
});

test("Rim contact keeps the grip still and a quarter-turn advances ten detents across the angle seam", async ({
  page,
}) => {
  await page.goto("/components/interactive-rotary-dial");
  await page.getByRole("button", { name: "Phone", exact: true }).click();
  const scene = page.locator(".stage.large .phone-art");
  const dial = scene.getByRole("slider", { name: "Level" });
  await expect(dial).toBeVisible();
  await dial.scrollIntoViewIfNeeded();
  const box = await dial.boundingBox();
  const move = (deg: number) =>
    page.mouse.move(
      box!.x + box!.width * (0.5 + 0.4 * Math.sin((deg * Math.PI) / 180)),
      box!.y + box!.height * (0.5 - 0.4 * Math.cos((deg * Math.PI) / 180)),
    );
  await move(-135);
  await page.mouse.down();
  await expect(dial).toHaveAttribute("aria-valuenow", "0");
  for (const angle of [-160, -179, -200, -225]) await move(angle);
  await expect(dial).toHaveAttribute("aria-valuenow", "10");
  await page.mouse.up();
  await scene.getByLabel("Save grind setting").click();
  await scene.getByLabel("Finer grind").click();
  await expect(dial).toHaveAttribute("aria-valuenow", "9");
  await scene.getByLabel("Restore saved setting").click();
  await expect(dial).toHaveAttribute("aria-valuenow", "10");
});
