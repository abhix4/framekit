import { expect, test } from "@playwright/test";

test("Wallet scrubs under the finger, cancels in place and respects a real release", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/components/wallet-card-stack");
  const stage = page.locator(".stage.large");
  const deck = stage.getByRole("group", { name: "Wallet" });
  const black = deck.getByRole("button", { name: /Framebank/ });
  const orange = deck.getByRole("button", { name: /Monarch/ });
  await expect(black).toHaveAttribute("aria-pressed", "true");
  await deck.scrollIntoViewIfNeeded();
  const box = (await deck.boundingBox())!;
  const start = box.x + box.width / 2,
    y = box.y + box.height * 0.65;
  const x = (d: number) => start + (d * box.width) / 194;
  await page.mouse.move(start, y);
  await page.mouse.down();
  await page.mouse.move(x(-82), y, { steps: 6 });
  await expect
    .poll(async () => {
      const b = (await black.boundingBox())!;
      return b.x + b.width / 2;
    })
    .toBeLessThan(x(-36));
  // The black pass is still selected until release. Losing capture
  // should return it to its slot even after crossing the threshold.
  await expect(black).toHaveAttribute("aria-pressed", "true");
  await black.dispatchEvent("pointercancel", { pointerId: 1, isPrimary: true });
  await page.mouse.up();
  await expect
    .poll(async () => {
      const b = (await black.boundingBox())!;
      return b.x + b.width / 2;
    })
    .toBeGreaterThan(x(-4));
  await expect(black).toHaveAttribute("aria-pressed", "true");
  await page.mouse.move(start, y);
  await page.mouse.down();
  await page.mouse.move(x(-76), y, { steps: 6 });
  await page.mouse.up();
  await expect(orange).toHaveAttribute("aria-pressed", "true");
  await orange.press("ArrowLeft");
  await expect(black).toHaveAttribute("aria-pressed", "true");
});

test("Writing ink and nib freeze together at their current phase", async ({
  page,
}) => {
  await page.goto("/components/ai-thinking-animation");
  const button = page.locator(".stage.large .fk5");
  await expect(button).toBeVisible();
  const frame = () =>
    button.evaluate((el) => [
      el.querySelector("svg g:last-child")?.getAttribute("transform"),
      ...Array.from(
        el.querySelectorAll<SVGPathElement>("path[stroke-dasharray]"),
        (el) => el.style.strokeDashoffset,
      ),
    ]);
  const before = await frame();
  await button.click();
  await expect.poll(frame).not.toEqual(before);
  await button.click();
  await expect(button).toHaveAttribute("aria-label", "Resume animation");
  const stopped = await frame();
  await button.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  expect(await frame()).toEqual(stopped);
});

test("Sleep card keeps one score and reverses on Escape", async ({ page }) => {
  await page.goto("/components/shared-element-card-expansion");
  const card = page.locator(".stage.large .scene").getByRole("button");
  await card.click();
  await expect(card).toHaveAttribute("aria-expanded", "true");
  await card.press("Escape");
  await expect(card).toHaveAttribute("aria-expanded", "false");
  await card.press("Enter");
  await expect(card.getByText("87", { exact: true })).toHaveCSS("opacity", "1");
  await expect(card.getByText("Good", { exact: true })).toHaveCount(1);
});

test("A destination card returns after a short drag and advances once per flick", async ({
  page,
}) => {
  await page.goto("/components/swipe-stack");
  const deck = page
    .locator(".stage.large")
    .getByRole("group", { name: "Destination cards" });
  const top = deck.getByRole("button");
  await expect(top).toHaveAccessibleName("Lisbon");
  await deck.scrollIntoViewIfNeeded();
  const box = (await deck.boundingBox())!;
  const x = (d: number) => box.x + box.width * (0.5 + d / 154);
  const y = box.y + box.height / 2;
  await page.mouse.move(x(0), y);
  await page.mouse.down();
  await page.mouse.move(x(8), y, { steps: 4 });
  await page.mouse.up();
  await expect(top).toHaveAccessibleName("Lisbon");
  await page.mouse.move(x(0), y);
  await page.mouse.down();
  await page.mouse.move(x(-68), y, { steps: 8 });
  await page.mouse.up();
  await expect(top).toHaveAccessibleName("Kyoto");
  await top.press("ArrowRight");
  await expect(top).toHaveAccessibleName("Bergen");
  await expect(top).toBeFocused();
});
