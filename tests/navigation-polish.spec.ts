import { expect, test, type Locator, type Page } from "@playwright/test";

async function example(page: Page, slug: string) {
  await page.goto("/components/" + slug);
  const scene = page.locator(".stage.large .scene");
  await expect(scene.locator("button,[role=slider]").first()).toBeVisible({
    timeout: 30000,
  });
  await scene.scrollIntoViewIfNeeded();
  return scene;
}

async function center(element: Locator) {
  const bounds = await element.boundingBox();
  if (!bounds) throw new Error("No bounds for gesture target");
  return {
    x: bounds.x + bounds.width / 2,
    y: bounds.y + bounds.height / 2,
    width: bounds.width,
  };
}

test("The liquid lens follows the finger between stops and returns on cancellation", async ({
  page,
}) => {
  const view = await example(page, "liquid-tab-bar");
  const group = view.getByRole("group", { name: "Destinations" });
  const home = group.getByRole("button", { name: "Home" });
  const lens = group.locator(":scope > div[aria-hidden=true]");
  const from = await center(home);
  const destination = from.x + from.width * 1.46;
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(destination, from.y, { steps: 5 });
  await expect
    .poll(async () => Math.abs((await center(lens)).x - destination))
    .toBeLessThan(2);
  await group.dispatchEvent("pointercancel", { pointerId: 1, isPrimary: true });
  await page.mouse.up();
  await expect(home).toHaveAttribute("aria-pressed", "true");
  await expect
    .poll(async () => Math.abs((await center(lens)).x - from.x))
    .toBeLessThan(2);
  await home.press("ArrowLeft");
  await expect(group.getByRole("button", { name: "Profile" })).toBeFocused();
  await expect(group.getByRole("button", { name: "Profile" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("Reversing a swipe through the center commits only the final action", async ({
  page,
}) => {
  const scene = await example(page, "swipe-reaction-picker");
  const { x, y, width } = await center(scene);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + width * 0.32, y, { steps: 6 });
  await page.mouse.move(x - width * 0.32, y, { steps: 8 });
  await page.mouse.up();
  await expect(scene.getByRole("button", { name: "Share" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await expect(scene.getByRole("button", { name: "Like" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("A held pull can cross the threshold, reverse, and release without creating a chat", async ({
  page,
}) => {
  const scene = await example(page, "pull-up-to-create");
  const handle = scene.getByRole("button");
  const { x, y, width } = await center(handle);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - width * 0.45, { steps: 5 });
  await expect(scene.getByText("New chat", { exact: true })).toBeVisible();
  await page.mouse.move(x, y - width * 0.04, { steps: 4 });
  await page.mouse.up();
  await expect(scene.getByText("Ask anything", { exact: true })).toHaveCSS(
    "opacity",
    "1",
  );
});

test("Elastic volume keeps its range at both extremes, including with reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const scene = await example(page, "elastic-slider");
  const slider = scene.getByRole("slider", { name: "Volume" });
  const { x, y, width } = await center(slider);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + width * 0.74, y, { steps: 5 });
  await expect(slider).toHaveAttribute("aria-valuenow", "100");
  await page.mouse.move(x - width * 0.74, y, { steps: 6 });
  await page.mouse.up();
  await expect(slider).toHaveAttribute("aria-valuenow", "0");
  await slider.press("PageUp");
  await expect(slider).toHaveAttribute("aria-valuenow", "10");
  await slider.press("End");
  await expect(slider).toHaveAttribute("aria-valuenow", "100");
});

test("Pinching magnifies around the midpoint of both contacts", async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "Multi-touch injection uses Chromium's input protocol",
  );
  const scene = await example(page, "pinch-to-zoom");
  const art = scene.locator('svg[viewBox="0 0 237 172"]');
  const original = await center(art);
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setTouchEmulationEnabled", {
    enabled: true,
    maxTouchPoints: 2,
  });
  // Keep the midpoint off the centerline. The artwork should translate with scale.
  const midpoint = original.x - original.width * 0.1;
  const pair = (spread: number) =>
    [-1, 1].map((direction, id) => ({
      x: midpoint + direction * original.width * spread,
      y: original.y - original.width * 0.03,
      id: id + 1,
    }));
  try {
    await session.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: pair(0.1),
    });
    for (const spread of [0.12, 0.14, 0.16, 0.18, 0.2]) {
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: pair(spread),
      });
    }
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect
      .poll(async () =>
        Math.abs((await center(art)).width / original.width - 2),
      )
      .toBeLessThan(0.04);
    await expect
      .poll(async () =>
        Math.abs((await center(art)).x - original.x - original.width * 0.1),
      )
      .toBeLessThan(3);
  } finally {
    await session.send("Emulation.setTouchEmulationEnabled", {
      enabled: false,
    });
    await session.detach();
  }
});

test("Radial menu accepts a continuous stroke from trigger to tool", async ({
  page,
}) => {
  const view = await example(page, "radial-menu");
  const { x, y, width } = await center(
    view.getByRole("button", { name: "Add" }),
  );
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - width * 0.68, { steps: 6 });
  await page.mouse.up();
  await expect(
    view.getByRole("button", { name: "Camera", expanded: false }),
  ).toBeVisible();
});
