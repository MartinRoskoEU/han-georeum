import { test, expect } from "@playwright/test";
import { createServer } from "node:http";
import { readFileSync, readdirSync } from "node:fs";
import { fresh } from "../src/model";
import releases from "../src/releases.json" with { type: "json" };

// Serve two revisions of the built PWA from a single isolated origin.
// The older fixture uses the same update protocol and a distinct cache.
test("aktualizácia prežije chybu, počká na súhlas a zachová pokrok aj zvuk offline", async ({
  page,
  context,
}) => {
  test.setTimeout(100000);
  const old = "0.0.99";
  const version = releases[0].version;
  let revision: "old" | "broken" | "new" = "old";
  let downloads = 0;
  const files = new Set(
    readdirSync("dist", { recursive: true, encoding: "utf8" }).map((s) =>
      s.replaceAll("\\", "/"),
    ),
  );
  const server = createServer((req, res) => {
    const file = (req.url || "").slice(1) || "index.html";
    if (
      !files.has(file) ||
      file === "assets" ||
      (revision === "broken" && file === "seal.svg")
    ) {
      res.writeHead(404).end();
      return;
    }
    const ext = file.split(".").pop()!;
    const types: Record<string, string> = {
      html: "text/html; charset=utf-8",
      js: "text/javascript; charset=utf-8",
      css: "text/css",
      svg: "image/svg+xml",
      webmanifest: "application/manifest+json",
      woff2: "font/woff2",
      png: "image/png",
    };
    res.setHeader("Content-Type", types[ext] || "application/octet-stream");
    res.setHeader("Cache-Control", "no-cache");
    if (ext === "zip") downloads++;
    const data = readFileSync("dist/" + file);
    if (ext === "js" && revision !== "new") {
      let js = data.toString();
      if (revision === "old") js = js.replaceAll(version, old);
      if (file === "sw.js")
        js = js.replace(
          "const nameOfCache = prefix +",
          'const nameOfCache = prefix + "' + revision + '-" +',
        );
      res.end(js);
    } else res.end(data);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const address = server.address();
    if (!address || typeof address === "string") throw Error();
    const url = "http://127.0.0.1:" + address.port + "/";
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true });
    const settings = () => button("Nastavenia").click();
    const home = () => button("Han Georeum domov").click();
    const check = () => button("Skontrolovať aktualizácie").click();
    const apply = () => button("Aktualizovať teraz").click();
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(url);
    await expect(page.getByText("Pripravené aj bez internetu")).toBeVisible({
      timeout: 20000,
    });
    const backup = {
      ...fresh(),
      version: 2,
      name: "Mira",
      lesson: 2,
      steps: { 2: 2 },
      paths: { 2: 1 },
      writingModes: { 2: 2 },
      finished: [1],
    };
    await page.evaluate(async (data) => {
      const open = indexedDB.open("han-georeum-1");
      await new Promise<void>((resolve, reject) => {
        open.onsuccess = () => {
          const tx = open.result.transaction("progress", "readwrite");
          tx.objectStore("progress").put(data, "main");
          tx.oncomplete = () => {
            open.result.close();
            resolve();
          };
          tx.onabort = reject;
        };
      });
    }, backup);
    await page.reload();
    await settings();
    await expect(page.locator(".updates")).toContainText(old);
    await expect(page.getByText("Používaš aktuálnu verziu.")).toBeVisible();
    const before = downloads;
    revision = "broken";
    await check();
    await expect(
      page.getByText(/Kontrola alebo sťahovanie zlyhali/),
    ).toBeVisible({ timeout: 20000 });
    await home();
    await button("Pokračovať v lekcii").click();
    await expect(page.getByText(/Napíš ㅜ/)).toBeVisible();
    revision = "new";
    await context.setOffline(true);
    await context.setOffline(false);
    await page.waitForFunction(
      async () => !!(await navigator.serviceWorker.getRegistration())?.waiting,
      undefined,
      { timeout: 30000 },
    );
    await expect(page.getByText(/Napíš ㅜ/)).toBeVisible();
    await expect(button("Aktualizovať teraz")).toHaveCount(0);
    await home();
    await expect(page.locator(".updates")).toContainText(version);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(360);
    await page.screenshot({ path: test.info().outputPath("home.png") });
    await button("Neskôr").click();
    await expect(button("Aktualizovať teraz")).toHaveCount(0);
    await settings();
    await page.locator(".updates summary").click();
    await expect(page.locator(".updates details")).toContainText(old);
    await page
      .locator(".updates")
      .screenshot({ path: test.info().outputPath("settings.png") });
    const other = await context.newPage();
    await other.goto(url);
    await expect(other.getByText("Pripravené aj bez internetu")).toBeVisible();
    await apply();
    await expect(page.getByText(/Zavri ostatné okná/)).toBeVisible();
    await other.getByLabel("Nastavenia").click();
    await other.getByLabel("Meno", { exact: true }).fill("Mirka");
    await other.reload();
    await expect(other.locator("h1")).toContainText("Mirka");
    await other.close();
    await apply();
    await expect(page.getByText(/Pokrok sa zmenil v inom okne/)).toBeVisible();
    await page.reload();
    await expect(page.locator("h1")).toContainText("Mirka");
    await settings();
    await page.evaluate(() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function () {
        IDBObjectStore.prototype.put = put;
        throw new DOMException("Test", "QuotaExceededError");
      };
    });
    await apply();
    await expect(page.getByText(/Aktualizácia je pozastavená/)).toBeVisible();
    expect(downloads).toBe(before);
    await context.setOffline(true);
    await apply();
    await expect(
      page.getByText("Aplikácia bola aktualizovaná na verziu " + version + "."),
    ).toBeVisible({ timeout: 20000 });
    await expect(page.locator("h1")).toContainText("Mirka");
    await settings();
    await expect(page.locator(".updates")).toContainText(version);
    await expect(button("Skontrolovať aktualizácie")).toBeDisabled();
    await expect(page.getByText(/103 vstavaných nahrávok/)).toBeVisible();
    const stored = await page.evaluate(async () => {
      const req = indexedDB.open("han-georeum-1");
      return new Promise((resolve) => {
        req.onsuccess = () => {
          const store = req.result
            .transaction("progress")
            .objectStore("progress");
          const original = store.get("before-migration"),
            main = store.get("main");
          main.onsuccess = () => resolve([original.result, main.result]);
        };
      });
    });
    expect(stored).toEqual([
      backup,
      expect.objectContaining({
        version: 3,
        lesson: 2,
        paths: { 2: 2 },
        writingModes: { 2: 2 },
        finished: [1],
      }),
    ]);
    await home();
    await button("Pokračovať v lekcii").click();
    await expect(page.getByText(/Napíš ㅜ/)).toBeVisible();
    await page
      .getByLabel(/Vypočuť/)
      .first()
      .click();
    await expect(page.locator(".lucide-pause")).toBeVisible();
  } finally {
    server.close();
    server.closeAllConnections();
  }
});
