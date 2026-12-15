import { expect, test } from "@playwright/test";

test("ㅎ používa vzor rukopisu aj offline a tlačenú podobu ukáže na požiadanie", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await expect(page.getByText("Pripravené aj bez internetu")).toBeVisible({
    timeout: 15000,
  });
  await context.setOffline(true);
  await page.reload();
  const brand = page.locator(".brand");
  await expect(brand).toContainText("한 걸음");
  await expect(brand).toHaveCSS("font-family", /^"Georeum Study"/);
  const loaded = await page.evaluate(async () => {
    const faces = await document.fonts.load('24px "Georeum Study"', "ㅎ한좋");
    return faces.some((face) => face.status === "loaded");
  });
  expect(loaded).toBe(true);
  const letter = page.locator(".letters").getByText("ㅎ", { exact: true });
  await expect(letter).toHaveCSS("font-family", /Georeum Study.*Noto Sans KR/);
  await letter.click();
  const print = page.locator(".print-hieut");
  await expect(print).toBeHidden();
  await page.getByText("Prečo môže ㅎ vyzerať inak?").click();
  await expect(print).toBeVisible();
  await expect(print).toHaveCSS("font-family", /^"Noto Sans KR"/);
  await expect(page.locator(".mini-letter")).toHaveText(["ㅎ", "ㅎ"]);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
});
