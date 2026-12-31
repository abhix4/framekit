import { expect, test, type Locator } from "@playwright/test";

async function bounds(locator: Locator) {
  const rect = await locator.boundingBox();
  if (!rect) throw new Error("Missing interaction surface");
  return rect;
}

test("the same live audio and layout survive fullscreen and the code tab", async ({
  page,
}) => {
  await page.goto("/components/expandable-music-player");
  const studio = page.locator(".stage.large");
  await studio.getByLabel("Expand player").click();
  const first = await studio.locator("audio").elementHandle();
  await studio.getByLabel("Seek").fill("7");
  await page.getByRole("button", { name: "Fullscreen", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(studio.getByLabel("Collapse player")).toBeVisible();
  await expect(studio.getByLabel("Seek")).toHaveValue("7");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Code", exact: true }).click();
  await expect(studio).toBeHidden();
  await page.getByRole("button", { name: "Preview", exact: true }).click();
  await expect(studio.getByLabel("Collapse player")).toBeVisible();
  await expect(studio.getByLabel("Seek")).toHaveValue("7");
  expect(await first!.evaluate((el) => el.isConnected)).toBe(true);
  await expect
    .poll(async () =>
      Math.abs(
        (await bounds(page.locator(".canvas"))).height -
          (await bounds(studio)).height,
      ),
    )
    .toBeLessThan(1);
});

test("album art follows a partial pull, reverses and locks on a full pull", async ({
  page,
}) => {
  await page.goto("/components/expandable-music-player");
  const scene = page.locator(".large .scene");
  const toggle = scene.getByLabel("Expand player");
  const { x, y, width, height } = await bounds(toggle);
  const scale = width / 264;
  const start = y + height / 2;
  await page.mouse.move(x + width * 0.22, start);
  await page.mouse.down();
  await page.mouse.move(x + width * 0.22, start - 32 * scale, { steps: 5 });
  const shell = scene.locator("audio").locator("..");
  await expect
    .poll(async () => (await bounds(shell)).height / scale)
    .toBeGreaterThan(115);
  await page.mouse.move(x + width * 0.22, start, { steps: 5 });
  await page.mouse.up();
  await expect(toggle).toBeVisible();
  await page.mouse.down();
  await page.mouse.move(x + width * 0.22, start - 76 * scale, { steps: 6 });
  await page.mouse.up();
  await expect(scene.getByLabel("Collapse player")).toBeVisible();
  await expect
    .poll(async () => (await bounds(shell)).height / scale)
    .toBeGreaterThan(204);
});

test("station lens tracks the finger and restores the committed row after cancellation", async ({
  page,
}) => {
  await page.goto("/components/liquid-glass-menu");
  const group = page.getByRole("group", { name: "Stations", exact: true });
  const { x, y, width, height } = await bounds(group);
  const lens = group
    .locator("[aria-hidden=true]")
    .filter({ hasText: "Playlists" })
    .first();
  const original = await bounds(lens);
  await page.mouse.move(x + width * 0.4, y + height * 0.375);
  await page.mouse.down();
  await page.mouse.move(x + width * 0.4, y + height * 0.72, { steps: 5 });
  await expect
    .poll(async () => (await bounds(lens)).y)
    .toBeGreaterThan(original.y + height * 0.18);
  await group.evaluate((el) =>
    el.dispatchEvent(
      new PointerEvent("pointercancel", { bubbles: true, pointerId: 1 }),
    ),
  );
  await page.mouse.up();
  await expect(group.getByRole("button", { name: "Radio" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect
    .poll(async () => Math.abs((await bounds(lens)).y - original.y))
    .toBeLessThan(1);
  await group.getByRole("button", { name: "Radio" }).press("End");
  await expect(
    group.getByRole("button", { name: "Favorites" }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("icon swipe moves before release, wraps around and interrupts playback", async ({
  page,
}) => {
  await page.goto("/components/3d-icon-switcher");
  const stage = page.locator(".large");
  const target = stage.getByRole("button", { name: /Rotate from/ });
  const icon = target.locator("svg").first();
  const { x, y, width, height } = await bounds(target);
  const start = await bounds(icon);
  await page.mouse.move(x + width * 0.5, y + height * 0.5);
  await page.mouse.down();
  await page.mouse.move(x + width * 0.2, y + height * 0.5, { steps: 8 });
  await expect
    .poll(async () => (await bounds(icon)).x)
    .toBeLessThan(start.x - 20);
  await page.mouse.up();
  await expect(target).toHaveAccessibleName("Rotate from Onyx");
  await target.press("ArrowLeft");
  await target.press("ArrowLeft");
  await expect(target).toHaveAccessibleName("Rotate from Volt");
  await stage.getByLabel("Play 3D Icon Switcher").click();
  await expect(target).toHaveAccessibleName("Rotate from Ember");
  await stage.getByLabel("Previous icon").click();
  await expect(stage.getByLabel("Play 3D Icon Switcher")).toBeVisible();
});

test("globe responds on both axes and stops coasting when held", async ({
  page,
}) => {
  await page.goto("/components/interactive-globe");
  const globe = page.locator(".large canvas");
  const snap = () => globe.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  const { x, y, width } = await bounds(globe);
  const initial = await snap();
  await globe.press("ArrowDown");
  await expect.poll(async () => (await snap()) !== initial).toBe(true);
  // A gap of 95 ms after the last move counts as a hold. Specify the
  // actual flick timing so a slow test runner cannot turn it into a hold.
  const cdp = await page.context().newCDPSession(page);
  const start = Date.now() / 1000 - 0.15;
  const flick = (
    type: "mousePressed" | "mouseMoved" | "mouseReleased",
    step: number,
    ms: number,
  ) =>
    cdp.send("Input.dispatchMouseEvent", {
      type,
      x: x + width * (0.3 + (step * 0.46) / 8),
      y: y + width * (0.5 + (step * 0.02) / 8),
      button: "left",
      buttons: type === "mouseReleased" ? 0 : 1,
      clickCount: type === "mouseMoved" ? 0 : 1,
      timestamp: start + ms / 1000,
    });
  await flick("mousePressed", 0, 0);
  for (let i = 1; i <= 8; i++) await flick("mouseMoved", i, i * 16);
  await flick("mouseReleased", 8, 136);
  const released = await snap();
  await expect.poll(async () => (await snap()) !== released).toBe(true);
  await page.mouse.move(x + width * 0.76, y + width * 0.52);
  await page.mouse.down();
  await page.waitForTimeout(110);
  const stopped = await snap();
  await page.waitForTimeout(150);
  expect((await snap()) === stopped).toBe(true);
  await page.mouse.up();
  await page.waitForTimeout(150);
  expect((await snap()) === stopped).toBe(true);
});

test("on a phone the sheet follows the finger, springs back on touchcancel, then dismisses", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    baseURL,
  });
  try {
    await page.goto("/components/sheet-transition");
    const scene = page.locator(".large .scene");
    const opener = scene.getByLabel("Open payment details");
    await opener.tap();
    const handle = scene.getByLabel("Close sheet");
    await expect(handle).toBeVisible();
    const cdp = await page.context().newCDPSession(page);
    const touch = (
      type: "touchStart" | "touchMove" | "touchCancel" | "touchEnd",
      x: number,
      y: number,
    ) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints:
          type === "touchCancel" || type === "touchEnd"
            ? []
            : [{ x, y, id: 1 }],
      });
    await page.waitForTimeout(600);
    const box = await bounds(handle);
    const scale = box.width / 40;
    const x = box.x + box.width * 0.5,
      y = box.y + 24 * scale;
    await touch("touchStart", x, y);
    await touch("touchMove", x, y + 54 * scale);
    await expect
      .poll(async () => Math.abs((await bounds(handle)).y - box.y - 54 * scale))
      .toBeLessThan(2);
    await touch("touchCancel", x, y);
    await expect
      .poll(async () => Math.abs((await bounds(handle)).y - box.y))
      .toBeLessThan(1);
    await expect(opener).toHaveAttribute("aria-expanded", "true");
    await touch("touchStart", x, y);
    await touch("touchMove", x, y + 72 * scale);
    await touch("touchEnd", x, y + 72 * scale);
    await expect(opener).toHaveAttribute("aria-expanded", "false");
  } finally {
    await page.close();
  }
});

test("artwork can reverse during entry, then reopen at portrait size without stretching", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/components/card-to-fullscreen?speed=0.5");
  const stage = page.locator(".stage.large");
  const open = stage.getByLabel("Open Dune in fullscreen");
  await open.click();
  const modal = page.getByRole("dialog", { name: "Dune" });
  await expect(modal).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(modal).toBeHidden();
  await open.click();
  await expect
    .poll(async () => Math.round((await bounds(modal)).height))
    .toBe(844);
  expect((await bounds(modal)).width).toBe(390);
  await expect(modal.locator("svg").first()).toHaveAttribute(
    "preserveAspectRatio",
    "xMidYMid slice",
  );
  await modal.getByLabel("Close artwork").click();
  await expect(modal).toBeHidden();
  await expect(open).toBeFocused();
});
