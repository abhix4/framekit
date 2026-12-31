import { test, expect, type Locator, type Page } from "@playwright/test";

async function specimen(page: Page, slug: string) {
  await page.goto("/components/" + slug);
  const stage = page.locator(".stage.large");
  await stage.scrollIntoViewIfNeeded();
  const scene = stage.locator(".scene");
  await expect(scene.locator("button, [role=slider]").first()).toBeVisible({
    timeout: 30000,
  });
  return scene;
}

// Use the local coordinate system even when the specimen is scaled to fit.
async function drag(
  page: Page,
  target: Locator,
  dx: number,
  dy: number,
  options: { hold?: Locator; x?: number; y?: number } = {},
) {
  const box = await target.boundingBox();
  const canvas = await page.locator(".stage.large .scene").boundingBox();
  if (!box || !canvas) throw new Error("Drag target is missing");
  const x = box.x + box.width * (options.x ?? 0.5);
  const y = box.y + box.height * (options.y ?? 0.5);
  await page.mouse.move(x, y);
  await page.mouse.down();
  if (options.hold) await expect(options.hold).toBeVisible();
  await page.mouse.move(
    x + (dx * canvas.width) / 320,
    y + (dy * canvas.height) / 240,
    { steps: 7 },
  );
  await page.mouse.up();
}
test("Swipe reaction respects cancellation, both directions and direct action buttons", async ({
  page,
}) => {
  const view = await specimen(page, "swipe-reaction-picker");
  const share = view.getByRole("button", { name: "Share" });
  const like = view.getByRole("button", { name: "Like" });
  await drag(page, view, 13, 0);
  await expect(share).toHaveAttribute("aria-pressed", "false");
  await drag(page, view, 90, 0);
  await expect(share).toHaveAttribute("aria-pressed", "true");
  await drag(page, view, -90, 0);
  await expect(like).toHaveAttribute("aria-pressed", "true");
  await like.press("Space");
  await expect(like).toHaveAttribute("aria-pressed", "false");
});
test("Liquid tabs follow the drag and accept keyboard selection", async ({
  page,
}) => {
  const view = await specimen(page, "liquid-tab-bar");
  await drag(page, view.getByRole("button", { name: "Home" }), 202, 0);
  await expect(view.getByRole("button", { name: "Profile" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await view.getByRole("button", { name: "Saved" }).press("Enter");
  await expect(view.getByRole("button", { name: "Saved" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});
test("Activity rings can be replayed and return to their starting lengths", async ({
  page,
}) => {
  const view = await specimen(page, "animated-activity-rings");
  const ring = view.locator("circle[stroke-linecap=round]").first();
  const read = () =>
    ring.evaluate((n) => parseFloat(getComputedStyle(n).strokeDasharray));
  const initial = await read();
  expect(initial).toBeGreaterThan(0);
  await page.getByLabel("Playback speed").selectOption("0.5");
  await view.getByRole("button").click();
  await expect.poll(read).toBeLessThan(initial * 0.3);
  await expect.poll(read).toBeGreaterThan(initial * 0.95);
});
test("Rotary dial maps angles to levels and obeys its bounds", async ({
  page,
}) => {
  const view = await specimen(page, "interactive-rotary-dial");
  const dial = view.getByRole("slider");
  await drag(page, dial, 67, 0);
  await expect(dial).toHaveAttribute("aria-valuenow", "83");
  await dial.press("End");
  await dial.press("ArrowRight");
  await expect(dial).toHaveAttribute("aria-valuenow", "100");
  await dial.press("Home");
  await expect(dial).toHaveAttribute("aria-valuenow", "0");
});
test("Long press navigation announces the hovered destination, then selects it", async ({
  page,
}) => {
  const view = await specimen(page, "long-press-navigation");
  await drag(page, view.getByLabel("Chats"), 125, 0, {
    hold: view.getByText("Chats", { exact: true }),
  });
  await expect(view.getByLabel("Projects")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(view.getByText("Projects", { exact: true })).toHaveCount(0);
});
test("Thinking icon pauses and resumes", async ({ page }) => {
  const view = await specimen(page, "ai-thinking-animation");
  await view.getByRole("button", { name: "Resume animation" }).click();
  await view.getByRole("button", { name: "Pause animation" }).click();
  await expect(
    view.getByRole("button", { name: "Resume animation" }),
  ).toHaveCSS("animation-play-state", "paused");
  await view.getByRole("button", { name: "Resume animation" }).click();
  await expect(view.getByRole("button", { name: "Pause animation" })).toHaveCSS(
    "animation-play-state",
    "running",
  );
});
test("Wallet stack changes the front card and reverses with the keyboard", async ({
  page,
}) => {
  const view = await specimen(page, "wallet-card-stack");
  const front = view.getByRole("button", { pressed: true });
  const first = await front.getAttribute("aria-label");
  expect(first).toBeTruthy();
  await front.click();
  await expect(front).not.toHaveAttribute("aria-label", first!);
  await front.press("ArrowLeft");
  await expect(front).toHaveAttribute("aria-label", first!);
});
test("Chart follows horizontal scrubbing and keyboard steps", async ({
  page,
}) => {
  const view = await specimen(page, "interactive-scrubbable-chart");
  const chart = view.getByRole("slider");
  await drag(page, chart, -102, 0);
  await expect(chart).toHaveAttribute("aria-valuenow", "0");
  await chart.press("ArrowRight");
  await expect(chart).toHaveAttribute("aria-valuenow", "1");
  await chart.press("End");
  await expect(chart).toHaveAttribute("aria-valuenow", "6");
});
test("Sleep score card expands and collapses on the same button", async ({
  page,
}) => {
  const view = await specimen(page, "shared-element-card-expansion");
  const card = view.getByRole("button");
  await card.click();
  await expect(card).toHaveAttribute("aria-expanded", "true");
  await card.press("Enter");
  await expect(card).toHaveAttribute("aria-expanded", "false");
});
test("Pull past the ring to create a new chat, or release early", async ({
  page,
}) => {
  const view = await specimen(page, "pull-up-to-create");
  await drag(page, view.getByRole("button"), 0, -20);
  await expect(view.getByText("Ask anything")).toBeVisible();
  await drag(page, view.getByRole("button"), 0, -109);
  await expect(view.getByText("Ask anything")).toHaveCount(0);
});
test("Reorder across two rows and move the last item up with the keyboard", async ({
  page,
}) => {
  const view = await specimen(page, "drag-to-reorder");
  const track = view.getByLabel(/After hours/);
  await drag(page, track, 0, 104);
  await expect(track).toHaveAttribute("aria-label", /position 3/);
  await track.press("ArrowUp");
  await expect(track).toHaveAttribute("aria-label", /position 2/);
});
test("Partial transfer swipe resets and complete swipe confirms", async ({
  page,
}) => {
  const view = await specimen(page, "swipe-to-confirm");
  const handle = view.getByRole("button");
  await drag(page, handle, 52, 0);
  await expect(handle).toHaveAccessibleName("Slide to confirm");
  await drag(page, handle, 163, 0);
  await expect(handle).toHaveAccessibleName("Reset transfer");
  await handle.click();
  await expect(handle).toHaveAccessibleName("Slide to confirm");
});
test("Short press cancels confirmation while long press completes", async ({
  page,
}) => {
  const view = await specimen(page, "hold-to-confirm");
  const button = view.getByRole("button");
  await button.click();
  await expect(button).toHaveAccessibleName("Hold to confirm");
  await button.focus();
  await page.keyboard.down("Space");
  await expect(button).toHaveAccessibleName("Reset confirmation");
  await page.keyboard.up("Space");
  await button.click();
  await expect(button).toHaveAccessibleName("Hold to confirm");
});
