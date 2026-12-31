import { expect, test, type Locator, type Page } from "@playwright/test";

async function showcase(page: Page, slug: string) {
  await page.goto("/components/" + slug);
  const scene = page.locator(".stage.large .scene");
  await scene.scrollIntoViewIfNeeded();
  await expect(scene.locator("button, [role=slider]").first()).toBeVisible();
  return scene;
}

async function bounds(locator: Locator) {
  const rect = await locator.boundingBox();
  if (!rect) throw Error("Could not measure the interactive surface");
  return rect;
}

test("Chart marker follows the actual curve between readings, snaps on release and changes weeks", async ({
  page,
}) => {
  const scene = await showcase(page, "interactive-scrubbable-chart");
  const chart = scene.getByRole("slider");
  const rect = await bounds(chart);
  const move = (x: number) =>
    page.mouse.move(rect.x + (rect.width * x) / 224, rect.y + rect.height / 2);
  const marker = chart.locator("[data-marker]");
  const x = () =>
    marker.evaluate((node) => {
      const box = node.getBoundingClientRect();
      return new DOMPoint(
        box.x + box.width / 2,
        box.y + box.height / 2,
      ).matrixTransform(
        (node as SVGCircleElement).ownerSVGElement!.getScreenCTM()!.inverse(),
      ).x;
    });
  await move(78);
  await page.mouse.down();
  try {
    for (const sample of [81, 90, 101, 145, 180, 151]) {
      await move(sample);
      await expect
        .poll(async () => Math.abs((await x()) - sample))
        .toBeLessThan(1.2);
      const error = await chart.evaluate((el) => {
        const trace = el.querySelector<SVGPathElement>("[data-trace]")!;
        const circle = el.querySelector<SVGCircleElement>("[data-marker]")!;
        const box = circle.getBoundingClientRect();
        const { x, y } = new DOMPoint(
          box.x + box.width / 2,
          box.y + box.height / 2,
        ).matrixTransform(circle.ownerSVGElement!.getScreenCTM()!.inverse());
        let from = 0,
          to = trace.getTotalLength();
        for (let i = 0; i < 20; i++) {
          const middle = (from + to) / 2;
          if (trace.getPointAtLength(middle).x < x) from = middle;
          else to = middle;
        }
        return Math.abs(trace.getPointAtLength((from + to) / 2).y - y);
      });
      expect(error).toBeLessThan(0.5);
    }
  } finally {
    await page.mouse.up();
  }
  await expect.poll(x).toBeCloseTo(146, 1);
  await chart.press("PageUp");
  await expect(scene.locator("[data-reading]")).toHaveText("80");
  await chart.press("PageDown");
  await expect(scene.locator("[data-reading]")).toHaveText("88");
});

test("Dragging a replay backwards, then releasing outside the widget, restores every activity goal", async ({
  page,
}) => {
  const scene = await showcase(page, "animated-activity-rings");
  const button = scene.getByRole("button", { name: "Replay activity rings" });
  const rect = await bounds(button);
  const lengths = () =>
    button
      .locator("circle[stroke-linecap=round]")
      .evaluateAll((nodes) =>
        nodes.map((n) =>
          Number(parseFloat(getComputedStyle(n).strokeDasharray).toFixed(3)),
        ),
      );
  const baseline = await lengths();
  expect(baseline.length).toBe(3);
  await page.mouse.move(rect.x + rect.width * 0.5, rect.y + rect.height * 0.13);
  await page.mouse.down();
  try {
    await page.mouse.move(
      rect.x - rect.width * 0.28,
      rect.y + rect.height * 0.13,
      { steps: 5 },
    );
    await expect.poll(async () => (await lengths())[0]).toBeLessThan(0.01);
  } finally {
    await page.mouse.up();
  }
  await expect.poll(lengths).toEqual(baseline);
});

test("Storage categories support keyboard focus transfer and clearing", async ({
  page,
}) => {
  const scene = await showcase(page, "animated-donut");
  const photos = scene.getByRole("button", { name: "Photos" });
  const videos = scene.getByRole("button", { name: "Videos" });
  await photos.press("Enter");
  await expect(photos).toHaveAttribute("aria-pressed", "true");
  await photos.press("ArrowRight");
  await expect(videos).toBeFocused();
  await expect(videos).toHaveAttribute("aria-pressed", "true");
  await videos.press("Escape");
  await expect(scene.getByText("100", { exact: true })).toBeVisible();
});

test("Fast direction changes on the duration wheel preserve every key step", async ({
  page,
}) => {
  const scene = await showcase(page, "wheel-picker");
  const wheel = scene.getByRole("slider", { name: "Duration" });
  await wheel.press("Home");
  await wheel.press("ArrowDown");
  await wheel.press("PageDown");
  await wheel.press("ArrowUp");
  await expect(wheel).toHaveAttribute("aria-valuenow", "20");
  await wheel.press("End");
  await wheel.press("ArrowDown");
  await expect(wheel).toHaveAttribute("aria-valuenow", "60");
});

test("The completion check can be interrupted and replayed without losing the next code", async ({
  page,
}) => {
  const scene = await showcase(page, "otp-input");
  const field = scene.getByRole("textbox", { name: "Six digit code" });
  await field.fill("021 408");
  await expect(scene.getByRole("status")).toHaveText("Code complete");
  await field.press("Escape");
  await expect(field).toHaveValue("");
  await field.fill("72-1890");
  await expect(field).toHaveValue("721890");
  await expect(scene.getByRole("status")).toHaveCSS("opacity", "1");
});
