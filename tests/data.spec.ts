import { expect, test, type Page } from "@playwright/test";

async function preview(page: Page, slug: string) {
  await page.goto("/components/" + slug);
  const stage = page.locator(".stage.large");
  await stage.scrollIntoViewIfNeeded();
  const scene = stage.locator(".scene");
  await expect(scene.locator(":scope > :not(.spinner)").first()).toBeVisible();
  return scene;
}

test("Form validates each step and retains the entered name when going back", async ({
  page,
}) => {
  const form = await preview(page, "animated-form");
  const field = form.getByRole("textbox");
  await field.press("Enter");
  await expect(form.getByRole("alert")).toBeVisible();
  await field.fill("Kai");
  await field.press("Enter");
  await expect(field).toHaveAttribute("placeholder", "City");
  await form.getByLabel("Back").click();
  await expect(field).toHaveValue("Kai");
  await field.press("Enter");
  await field.fill("Lisbon");
  await field.press("Enter");
  await expect(form).toContainText("Hello Kai from Lisbon!");
  await form.getByRole("button", { name: "Start over" }).click();
  await expect(field).toHaveValue("");
});

test("Numeric code input accepts a formatted value, then clears and refocuses", async ({
  page,
}) => {
  const scene = await preview(page, "otp-input");
  const input = scene.getByRole("textbox", { name: "Six digit code" });
  await input.fill("23 5x-9107");
  await expect(input).toHaveValue("235910");
  await expect(scene).toContainText("Code complete");
  await scene.getByRole("button", { name: "Clear code" }).press("Enter");
  await expect(input).toHaveValue("");
  await expect(input).toBeFocused();
});

test("Range handles keep a gap, including Home and End jumps", async ({
  page,
}) => {
  const scene = await preview(page, "range-selector");
  const low = scene.getByRole("slider", { name: "Minimum price" });
  const high = scene.getByRole("slider", { name: "Maximum price" });
  await low.press("End");
  await expect(low).toHaveAttribute("aria-valuenow", "360");
  await high.press("Home");
  await expect(high).toHaveAttribute("aria-valuenow", "370");
  await high.press("End");
  await low.press("Home");
  await expect(scene).toContainText("$0 – $500");
});

test("City suggestions support keyboard selection, dismiss and empty results", async ({
  page,
}) => {
  const scene = await preview(page, "search-suggestions");
  const field = scene.getByRole("combobox", { name: "Search cities" });
  await field.fill("Pa");
  await expect(scene.getByRole("option")).toHaveCount(3);
  await field.press("ArrowDown");
  await expect(
    scene.getByRole("option", { name: "Palm Springs" }),
  ).toHaveAttribute("aria-selected", "true");
  await field.press("Enter");
  await expect(field).toHaveValue("Palm Springs");
  await expect(field).toHaveAttribute("aria-expanded", "false");
  await field.fill("zzzz");
  await expect(scene).toContainText("No matching cities");
  await field.press("Escape");
  await expect(field).toHaveAttribute("aria-expanded", "false");
});

test("Minute dial wraps at the hour and remains usable with reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const scene = await preview(page, "time-dial");
  const dial = scene.getByRole("slider");
  await dial.press("Home");
  await dial.press("ArrowLeft");
  await expect(dial).toHaveAttribute("aria-valuenow", "59");
  await dial.press("ArrowRight");
  await expect(dial).toHaveAttribute("aria-valuenow", "0");
});
