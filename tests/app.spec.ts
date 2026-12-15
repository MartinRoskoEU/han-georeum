import { test, expect, type Page, type BrowserContext } from "@playwright/test";
import { existsSync } from "node:fs";
import { layout } from "../src/hangul";
test("reproduktor pri slabikách sleduje výber, pri nadpise prehrá celé slovo", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await page.getByText("Začať lekciu", { exact: true }).click();
  await page.getByText("Rozobrať slovo").click();
  const title = page.locator(".word-heading");
  const picker = page.locator(".syllable-picker");
  await expect(title).toContainText("아이 · dieťa");
  await expect(picker.getByLabel("Vypočuť – slabiku 아")).toBeVisible();
  await picker.getByLabel("Opakovať").click();
  await picker.getByLabel("Vypočuť – slabiku 아").tap();
  await expect(picker.getByLabel("Pozastaviť – slabiku 아")).toBeVisible();
  await picker.getByText("이", { exact: true }).tap();
  await expect(picker.getByLabel("Pozastaviť – slabiku 아")).toHaveCount(0);
  await picker.getByText("1×").click();
  await picker.getByLabel("Vypočuť – slabiku 이").tap();
  await expect(picker.getByLabel("Pozastaviť – slabiku 이")).toBeVisible();
  await title.getByLabel("Vypočuť – celé slovo 아이").tap();
  await expect(title.getByLabel("Pozastaviť – celé slovo 아이")).toBeVisible();
  await expect(picker.getByLabel("Vypočuť – slabiku 이")).toBeVisible();
  await page.getByRole("button", { name: /Samohláska/ }).click();
  await expect(page.getByLabel("Vypočuť – písmeno ㅣ (이)")).toBeVisible();
  await expect(
    page.locator(".study button[aria-label^='Vypočuť –']"),
  ).toHaveCount(3);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
});
test("celá prvá lekcia offline, úložisko a obnovenie zálohy", async ({
  page,
  context,
}) => {
  test.setTimeout(100000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (
      /^https?:/.test(r.url()) &&
      new URL(r.url()).origin !== new URL(test.info().project.use.baseURL!).origin
    )
      errors.push(r.url());
  });
  const click = async (name: string) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await page.goto("/");
  await expect(page.getByText("Pripravené aj bez internetu")).toBeVisible({
    timeout: 15000,
  });
  await context.setOffline(true);
  await page.reload();
  await click("Začať lekciu");
  await expect(page.locator(".example")).toContainText("아이");
  await expect(page.locator(".example")).toContainText("dieťa");
  await expect(page.locator(".study")).not.toContainText(/아이예요|zub|아기/);
  await click("Rozobrať slovo");
  await expect(
    page.getByText("V tejto lekcii sa naučíš tri nové písmená"),
  ).toBeVisible();
  await expect(page.getByText(/Písmeno ㅇ napíšeš dvakrát/)).toBeVisible();
  await click("Prejsť na písanie");
  await practiceWriting(page, context, "ㅇㅏㅣ아이", "아이");
  await click("아");
  await click("Pokračovať");
  await expect(page.locator(".study select")).toHaveCount(0);
  await expect(page.getByText("Kto je to?", { exact: true })).toBeVisible();
  await expect(page.locator(".study")).not.toContainText(
    /아이예요|아기예요|안녕히|귀엽네요/,
  );
  const pieces = page.locator(".study button.part");
  await expect(pieces).toHaveCount(2);
  await pieces.filter({ hasText: "이" }).click();
  await expect(page.getByRole("status")).toContainText("아 + 이 → 아이");
  await pieces.filter({ hasText: "아" }).click();
  await pieces.filter({ hasText: "이" }).click();
  await expect(page.getByRole("status")).toContainText("아이 · dieťa");
  await expect(page.getByText("Je to dieťa.", { exact: true })).toBeVisible();
  await expect(page.locator(".bubble.mine")).toContainText("아이예요.");
  await click("Pokračovať");
  await click("dieťa");
  await click("Pokračovať");
  await expect(page.getByText("Lekcia je hotová!")).toBeVisible();
  await page.reload();
  await click("Nastavenia");
  const file = page.waitForEvent("download");
  await click("Exportovať pokrok");
  const data = await (await file).path();
  await page.getByLabel("Meno", { exact: true }).fill("Test");
  await page.locator('input[accept=".json"]').setInputFiles(data);
  await page.getByText(/Nahradiť pokrok · 1 /).click();
  await expect(page.getByLabel("Meno", { exact: true })).toHaveValue("");
  await click("Môj pokrok");
  await expect(page.getByText(/Dokončené lekcie · 1 z/)).toBeVisible();
  expect(errors).toEqual([]);
});
test("pri písaní sa dá dotykom vypočuť slabika aj celé slovo", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("navigation").getByText("Písanie").tap();
  await page.getByLabel("Vlastný text v hangule").fill("아이");
  await page.getByRole("button", { name: "Písať", exact: true }).tap();
  const pad = page.locator(".pad");
  for (const label of ["Slabika", "Celé slovo"]) {
    await pad.getByLabel("Vypočuť – " + label).tap();
    await expect(pad.getByLabel("Pozastaviť – " + label)).toBeVisible();
  }
});
test("písanie kontroluje hranicu zhody, opravu aj voľbu 90 %", async ({
  page,
}) => {
  await page.goto("/");
  const start = async () => {
    await page.getByRole("navigation").getByText("Písanie").click();
    await page.locator(".letters").getByText("ㅣ", { exact: true }).click();
  };
  const stroke = async (startY: number) => {
    const canvas = page.locator("canvas");
    await canvas.scrollIntoViewIfNeeded();
    const box = (await canvas.boundingBox())!;
    const x = box.x + box.width / 2;
    await page.mouse.move(x, box.y + (box.height * startY) / 100);
    await page.mouse.down();
    await page.mouse.move(x, box.y + box.height * 0.83, { steps: 6 });
    await page.mouse.up();
  };
  await start();
  const status = page.getByRole("status");
  await stroke(37);
  await expect(status).toContainText("79 %");
  await page.getByText("Opraviť posledný ťah").click();
  await stroke(36);
  await expect(status).toContainText("80 %");
  await expect(page.getByLabel("Spôsob písania")).toHaveValue("2");
  await page.getByLabel("Nastavenia").click();
  await page.getByLabel("Automaticky pokračovať").selectOption("90");
  await page.reload();
  await start();
  await stroke(36);
  await expect(status).toContainText("80 %");
  await expect(status).not.toContainText("pokračujeme");
  await page.getByText("Skúsiť znova").click();
  await stroke(26);
  await expect(status).toContainText("90 %");
  await expect(page.getByLabel("Spôsob písania")).toHaveValue("2");
});
test("Sori je dostupná bez importu po prvom načítaní aj offline", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await expect(page.getByText("Pripravené aj bez internetu")).toBeVisible();
  await expect(page.getByText("Trénuj porozumenie")).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await page.getByLabel("Nastavenia").click();
  await expect(page.getByText(/103 vstavaných/)).toBeVisible();
  await page.getByRole("navigation").getByText("Domov").click();
  await page.locator(".hero button").click();
  await page.getByLabel("Vypočuť", { exact: true }).first().click();
  await expect(page.locator(".lucide-pause")).toBeVisible();
});
test("súkromné audio zostáva lokálne a funguje aj po odpojení", async ({
  page,
  context,
}) => {
  test.skip(
    !existsSync(".local/Sori-ukazka.zip"),
    "Súkromný súbor iba u vlastníka",
  );
  await page.goto("/");
  await expect(page.getByText("Pripravené aj bez internetu")).toBeVisible();
  await context.setOffline(true);
  await page.getByLabel("Nastavenia").click();
  await page.getByText("Pridať ďalšie nahrávky").click();
  await page
    .locator('input[accept=".zip"]')
    .setInputFiles(".local/Sori-ukazka.zip");
  await expect(page.getByRole("status", {name: "Správa o súbore"})).toContainText("pripravený");
  await page.reload();
  await page.getByText("Počúvanie", { exact: true }).click();
  await page.getByLabel("Vypočuť", { exact: true }).click();
  await expect(page.locator(".lucide-pause")).toBeVisible();
});
test("pracovný kurz, samostatné skúšky a prístupné ovládanie", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const tab = async (s: string) =>
    page.getByRole("navigation").getByText(s).click();
  await tab("Kurz");
  const unit = page.locator("details.panel").last();
  await unit.locator("summary").click();
  await unit.getByText("Rozprávam o sebe").click();
  await expect(page.getByText(/한국에 가고 싶어서 배워요/)).toBeVisible();
  await tab("Kurz");
  await page.getByText("Záverečné rozhovory").click();
  await page.getByPlaceholder("Napíš po kórejsky").fill("저는 마르틴이에요.");
  await page.getByText("Overiť odpoveď").click();
  await page.getByText("Pokračovať", { exact: true }).click();
  await expect(
    page.getByText("Kde bývaš?", { exact: true }).first(),
  ).toBeVisible();
  await tab("Kurz");
  await page.getByText("Samostatné písanie", { exact: true }).click();
  await expect(page.locator("canvas")).toBeVisible();
  await tab("Slovník");
  await page
    .getByPlaceholder("Hľadaj po slovensky alebo kórejsky")
    .fill("voda");
  await page.locator(".entry summary").first().click();
  await page.getByText("Precvičiť význam").first().click();
  await page.getByText("Ukázať odpoveď").click();
  await page.getByText("Bez problémov").click();
  await page.reload();
  await expect(
    page.getByText("Pokračovať v lekcii").or(page.getByText("Začať lekciu")),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
test("úvodné rozhovory vyžadujú len prebraté časti slova", async ({ page }) => {
  await page.goto("/");
  const words = [
    "아이",
    "오이",
    "우유",
    "나무",
    "엄마",
    "가수",
    "ㅂㅏㅂ",
    "ㅁㅜㄹ",
    "ㄱㅐ",
  ];
  for (let i = 0; i <= 9; i++) {
    await page.getByRole("navigation").getByText("Slovník").click();
    await page.getByText("Rozhovory", { exact: true }).click();
    const entry = page.locator("details.entry").nth(i);
    await entry.locator("summary").click();
    await entry.getByText("Začať rozhovor").click();
    if (i === 9) {
      await page.getByText("Skúsiť si objednať").click();
      await expect(page.locator(".answers button small")).toHaveCount(4);
      await page.locator(".answers button").filter({ hasText: "káva" }).click();
      await expect(page.locator(".bubble.mine")).toContainText(
        "Prosím si kávu.",
      );
      break;
    }
    for (const piece of words[i])
      await page.locator("button.part").filter({ hasText: piece }).click();
    await expect(page.getByText(/Celá veta je len ukážka/)).toBeVisible();
    await expect(page.locator(".bubble.mine u")).not.toBeEmpty();
    await page.getByText("Pokračovať", { exact: true }).click();
    await expect(
      page.getByPlaceholder("Hľadaj po slovensky alebo kórejsky"),
    ).toBeVisible();
    await page.getByRole("navigation").getByText("Domov").click();
  }
});
test("rozhovor bez nahrávky vedie cez ukážku, opravu a ústnu odpoveď", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("navigation").getByText("Slovník").click();
  await page.getByText("Rozhovory", { exact: true }).click();
  const entry = page.locator("details.entry").nth(10);
  await entry.locator("summary").click();
  await entry.getByText("Začať rozhovor").click();
  await expect(page.getByRole("combobox")).toHaveCount(0);
  await page.getByText("Skúsiť bez prekladu").click();
  await page.getByText("이게 얼마예요?", { exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Skús napríklad");
  await page.getByText("별이에요.", { exact: true }).click();
  await page.getByText("Skúsiť nahlas").click();
  await expect(
    page.getByText("Prečítaj si otázku a odpovedz nahlas"),
  ).toBeVisible();
  await page.getByText("Porovnať so vzorom").click();
  await expect(page.getByText("To je hviezda.", { exact: true })).toBeVisible();
  await page.getByText("Zvládol som to").click();
  await expect(
    page.getByPlaceholder("Hľadaj po slovensky alebo kórejsky"),
  ).toBeVisible();
});
test("odmietne neplatný balík a zálohu bez straty profilu", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Nastavenia").click();
  const name = page.getByLabel("Meno", { exact: true });
  await name.fill("Mária");
  await page.locator('input[accept=".json"]').setInputFiles({
    name: "invalid.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"version":1234}'),
  });
  await expect(page.getByRole("status", {name: "Správa o súbore"})).toContainText("nepodarilo");
  await page.locator('input[accept=".zip"]').setInputFiles({
    name: "invalid.zip",
    mimeType: "application/zip",
    buffer: Buffer.from("nie je balík"),
  });
  await expect(page.getByRole("status", {name: "Správa o súbore"})).toContainText("nepodarilo");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Mária");
});
test("otvorí každú lekciu a zobrazí jej vysvetlenie", async ({ page }) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.locator("nav button").nth(1).click();
  for (let n = 0; n < 120; n++) {
    const unit = page.locator("details.panel").nth(Math.floor(n / 10));
    await unit.evaluate((el) => ((el as HTMLDetailsElement).open = true));
    await unit
      .locator(".list")
      .nth(n % 10)
      .evaluate((el) => (el as HTMLElement).click());
    await page
      .locator(".study .primary")
      .evaluate((el) => (el as HTMLElement).click());
    await expect(page.locator(".study .hint").first()).toBeVisible();
    await page
      .locator("nav button")
      .nth(1)
      .evaluate((el) => (el as HTMLElement).click());
  }
  expect(errors).toEqual([]);
});
test("objednávka vody a nápoja so sebou majú odlišný priebeh", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("nav button").last().click();
  await page.getByText("Rozhovory", { exact: true }).click();
  await page.getByText("V kaviarni · celý rozhovor").click();
  const choose = async (text: string) =>
    page.getByRole("button").filter({ hasText: text }).first().click();
  await choose("안녕하세요.");
  await choose("물 주세요.");
  await expect(page.getByText("Tu máte vodu.")).toBeVisible();
  await choose("감사합니다.");
  await choose("Skúsiť inú objednávku");
  await choose("안녕하세요.");
  await choose("녹차 한 잔");
  await choose("포장해 주세요");
  await choose("카드로 할게요");
  await expect(page.getByText("Tu je vaša objednávka so sebou.")).toBeVisible();
  await choose("고맙습니다.");
  await expect(page.getByText("Objednávka je vybavená.")).toBeVisible();
});
test("navigácia a laboratórium pri šírkach od 360 do 1280", async ({
  page,
}) => {
  await page.goto("/");
  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const name of ["Domov", "Kurz", "Slovník", "Písanie"]) {
      await page.getByRole("navigation").getByText(name).click();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
    await page.getByText("Poskladať slabiku").click();
    await page.locator("select").last().selectOption("ㄹ");
    await expect(page.locator(".big")).toHaveText("할");
  }
});

test("druhá lekcia oddelí slabiky uhorky od porovnania s 우", async ({ page, context }) => {
  test.setTimeout(110000);
  await page.goto("/");
  await page.locator("nav button").nth(1).click();
  const unit = page.locator("details.panel").first();
  await unit.evaluate((el) => ((el as HTMLDetailsElement).open = true));
  await unit.locator(".list").nth(1).click();
  await expect(page.locator(".study")).toContainText("o-i");
  await page.locator(".study .primary").click();
  await expect(page.locator(".syllable-picker .part b")).toHaveText(["오", "이"]);
  for (const s of ["오", "우"]) {
    await page.getByLabel("Vypočuť – porovnanie slabiky " + s).tap();
    await expect(page.getByLabel("Pozastaviť – porovnanie slabiky " + s)).toBeVisible();
  }
  await page.locator(".study .primary").click();
  await expect(page.locator(".study")).toContainText("Napíš samohlásku ㅗ");
  await practiceWriting(page, context, "ㅗ오ㅜ우이", "오이");
  await expect(page.getByText("Rozlíš podobné tvary")).toBeVisible();
});

async function practiceWriting(page: Page, context: BrowserContext, symbols: string, word: string) {
  const click = async (name: string) =>
    page.getByRole("button", { name, exact: true }).first().click();
  const cdp = await context.newCDPSession(page);
  const withAudio = existsSync("sori-elevenlabs.io.zip");
  const plan = [...symbols].flatMap((s) => [
    [s, "Vedené obťahovanie"],
    [s, "Obťahovanie"],
  ]);
  for (const m of ["Odpisovanie", "Spamäti", ...(withAudio ? ["Diktát"] : [])])
    for (const s of word) plan.push([s, m]);
  for (const [sym, mode] of plan) {
    await expect(page.getByLabel("Spôsob písania")).toHaveCount(0);
    await expect(
      page.locator(".pad").getByText(mode, { exact: true }),
    ).toBeVisible();
    const pad = page.locator(".pad");
    if (withAudio && mode === "Vedené obťahovanie" && sym === "ㅇ") {
      await pad.getByText("Názov písmena").tap();
      await expect(pad.locator(".lucide-pause")).toBeVisible();
    }
    if (mode === "Odpisovanie") {
      await expect(page.getByText("Píš po jednej slabike")).toBeVisible();
      await expect(pad.getByText(`Teraz napíš iba ${sym}.`)).toBeVisible();
      await expect(pad.locator('[aria-current="step"]')).toHaveText(sym);
      await expect(
        pad.getByText(`Slabika ${word.indexOf(sym) + 1} z 2`),
      ).toBeVisible();
    }
    if (mode === "Spamäti") {
      const cue = sym === "오" ? "o" : sym === "아" ? "a" : "i";
      const prompt = pad.locator(".writing-prompt");
      await expect(prompt).toContainText(`Napíš spamäti slabiku „${cue}“.`);
      await expect(pad.locator(".sheet .diagram")).toHaveCount(0);
      await click("Ukázať slabiku");
      await expect(prompt).toContainText(`Teraz napíš iba ${sym}.`);
      await expect(pad.getByLabel("Predloha " + sym)).toBeVisible();
      await expect(pad.locator(".writing-blocks")).toHaveCount(0);
      await click("Skryť slabiku");
      await expect(prompt).toContainText(`Napíš spamäti slabiku „${cue}“.`);
      await expect(pad.locator(".sheet .diagram")).toHaveCount(0);
    }
    if (mode === "Diktát") {
      await expect(
        pad.getByText(`Teraz napíš iba ${word.indexOf(sym) + 1}. slabiku.`),
      ).toBeVisible();
      await expect(pad.locator(".writing-blocks")).toHaveCount(0);
    }
    if (withAudio && mode === "Odpisovanie") {
      await pad.getByText("Slabika", { exact: true }).click();
      await expect(pad.getByLabel("Pozastaviť – Slabika")).toBeVisible();
      await pad.getByText("Celé slovo").click();
      await expect(pad.getByLabel("Pozastaviť – Celé slovo")).toBeVisible();
    }
    if (mode === "Diktát" && sym === word[0]) {
      await expect(pad.locator(".sound-caption")).toHaveCount(0);
      await expect(page.getByText("Počúvaj a napíš")).toBeVisible();
      await expect(page.getByText(/Najprv si prehraj/)).toHaveCount(0);
    }
    const canvas = page.locator("canvas");
    await canvas.evaluate(async (el) => {
      await Promise.all(document.getAnimations().map((a) => a.finished));
      el.scrollIntoView({ block: "center" });
    });
    const box = (await canvas.boundingBox())!;

    for (const [index, line] of layout(sym).entries()) {
      for (const [i, [x, y]] of line.entries()) {
        await cdp.send("Input.dispatchTouchEvent", {
          type: i ? "touchMove" : "touchStart",
          touchPoints: [
            {
              x: box.x + (x * box.width) / 100,
              y: box.y + (y * box.height) / 100,
            },
          ],
        });
      }
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      if (withAudio && sym === "ㅏ" && mode === "Obťahovanie" && index === 0) {
        await expect(pad.getByText(/Ťahy 1 \/ 2/)).toBeVisible();
        await pad.getByText("Samohláska").click();
        await expect(pad.locator(".lucide-pause")).toBeVisible();
        await expect(pad.getByText(/Ťahy 1 \/ 2/)).toBeVisible();
      }
    }
    await expect(page.getByRole("status")).toContainText("pokračujeme");
    if (withAudio) {
      const playing = pad.locator('[role="status"] b[lang="ko"]');
      const spoken =
        ({ ㅇ: "이응", ㅏ: "아", ㅣ: "이", ㅗ: "오", ㅜ: "우" } as Record<string, string>)[sym] ?? sym;
      await expect(playing).toHaveText(spoken);
      if (sym === "이" && (mode === "Odpisovanie" || mode === "Diktát")) {
        await expect(playing).toHaveText(word);
      }
    }
    await expect(page.getByRole("status")).toHaveCount(0, { timeout: 10000 });
    if (sym === "ㅇ" && mode === "Vedené obťahovanie") {
      await page.reload();
      await click("Pokračovať v lekcii");
      await expect(
        page.locator(".pad").getByText("Obťahovanie", { exact: true }),
      ).toBeVisible();
    }
  }
}
