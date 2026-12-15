import { it, expect } from "vitest";
import { L, V, T, split, assemble, layout, grade, nameOf, rr } from "./hangul";
import { lessons, soundRules, prompts, vocab } from "./course";
import { fresh, restore, revise } from "./model";
it("rozloží aj zloží všetkých 11 172 slabík vrátane NFD a vytvorí platné predlohy", () => {
  for (let n = 44032; n <= 55203; n++) {
    const c = String.fromCharCode(n),
      [l, v, t] = split(c.normalize("NFD"));
    if (
      assemble(l, v, t) !== c ||
      layout(c).length !== [l, v, t].filter(Boolean).flatMap(layout).length ||
      layout(c)
        .flat(2)
        .some((x) => x < 0 || x > 100 || !Number.isFinite(x))
    )
      throw Error(c);
  }
  expect(() => assemble("ㄸ", "ㅏ", "ㄸ")).toThrow();
});
it("prijme správne a mierne posunuté ťahy", () => {
  for (const a of L + V + T.slice(1) + "아이우유물한글괜찮아요") {
    expect(grade(layout(a), a).score).toBe(100);
    expect(
      grade(
        layout(a).map((s) => s.map(([x, y]) => [x + 3, y - 2])),
        a,
      ).score,
    ).toBeGreaterThan(85);
  }
});
it("prijíma aj syntetické odchýlky pri písaní a rozlišuje podobné smery", () => {
  let good = 0,
    bad = 0,
    total = 0;
  for (const [a, b] of [
    "ㅏㅓ",
    "ㅗㅜ",
    "ㅑㅕ",
    "ㅛㅠ",
    "ㅓㅏ",
    "ㅜㅗ",
    "ㅕㅑ",
    "ㅠㅛ",
    "가거",
    "모무",
    "아어",
  ]) {
    for (let k = 0; k < 24; k++) {
      const input = layout(a).map((s) =>
        s.map(([x, y], j): [number, number] => [
          x + Math.cos(k + j) * 4,
          y + Math.sin(k * 2 + j) * 4,
        ]),
      );
      total++;
      good += Number(grade(input, a).score >= 65);
      bad += Number(grade(input, b).score >= 65);
    }
  }
  expect(good / total).toBeGreaterThanOrEqual(0.9);
  expect(bad / total).toBeLessThanOrEqual(0.05);
});
it("odmietne opačné strany aj chýbajúce ťahy", () => {
  for (const [a, b] of [
    "ㅏㅓ",
    "ㅗㅜ",
    "ㅑㅕ",
    "ㅛㅠ",
    "ㅓㅏ",
    "ㅜㅗ",
    "ㅕㅑ",
    "ㅠㅛ",
    "무누",
    "가거",
    "모무",
    "아어",
  ])
    expect(grade(layout(a), b).score, a + b).toBeLessThan(65);
  expect(grade(layout("무"), "물").score).toBeLessThan(65);
});
it("nevynechá termín po chybe a oddelí schopnosti", () => {
  const c = revise(undefined, 2, 0);
  expect(c.due).toBe(86400000);
  expect(revise(c, 2, 0).due).toBe(3 * 86400000);
  expect(revise(c, 0, 0).due).toBe(60000);
});
it("obnoví správny znak a režim lekcií 2 a 8 zo zálohy verzie 2", () => {
  for (const [id, path] of [[2, "ㅗㅜ오이"], [8, "ㄹㅁㅜ무물"]] as const) {
    [...path].forEach((symbol, i) => {
      const old = { ...fresh(), version: 2, lesson: id, steps: { [id]: 2 },
        paths: { [id]: i }, writingModes: { [id]: 2 }, finished: [1] };
      const p = restore(JSON.stringify(old));
      expect(lessons[id - 1].path[p.paths[id]]).toBe(symbol);
      expect(p).toEqual({ ...old, version: 3, paths: { [id]: p.paths[id] } });
      expect(restore(JSON.stringify(p))).toEqual(p);
    });
  }
  expect(() => restore(JSON.stringify({ ...fresh(), version: 2, paths: { 2: 4 } }))).toThrow();
});
it("záloha prejde kontrolou a poškodené údaje sa odmietnu", () => {
  const p = fresh();
  p.reviews["2:아"] = revise(undefined, 1);
  expect(restore(JSON.stringify(p))).toEqual(p);
  expect(
    restore(
      JSON.stringify({
        ...p,
        readWriting: undefined,
        writingThreshold: undefined,
        writingModes: undefined,
      }),
    ),
  ).toEqual(p);
  const strict = { ...p, writingThreshold: 90, writingModes: { 1: 2, 8: 5 } };
  expect(restore(JSON.stringify(strict))).toEqual(strict);
  expect(
    restore(JSON.stringify({ ...p, version: 1, paths: undefined })),
  ).toEqual(p);
  for (const a of [
    { writingThreshold: 0 },
    { writingModes: { 1: 6 } },
    { lesson: -1 },
    { version: 9 },
    { reviews: { "2:아": null } },
    { ink: ["https://example.org"] },
    { steps: { 1: 20 } },
    { finished: [-1] },
  ])
    expect(() => restore(JSON.stringify({ ...p, ...a }))).toThrow();
});
it("overí väzby pilotných dát a zvukových textov", () => {
  expect(lessons.length).toBe(120);
  expect(
    vocab.every(
      (w) => !!w.part && !/[가-힣]/.test(w.sk) && /^[가-힣 ]+$/.test(w.ko),
    ),
  ).toBe(true);
  expect(vocab.filter((w) => w.id <= 10).every((w) => !!w.reading)).toBe(true);
  expect(new Set(vocab.map((w) => w.ko)).size).toBeGreaterThanOrEqual(800);
  expect(new Set(lessons.map((l) => l.title)).size).toBe(120);
  for (const l of lessons) {
    const p = fresh();
    p.lesson = l.id;
    for (const value of [l.focus, l.a, l.alt, l.q, ...l.path]) {
      expect(value).toBeTruthy();
      p.reviews["4:" + value] = revise(undefined, 2);
    }
    expect(l.alt).not.toEqual(l.a);
    expect(l.altSk).toBeTruthy();
    expect(restore(JSON.stringify(p))).toEqual(p);
  }
  for (const l of lessons) {
    expect(l.words[0].ko).toBe(l.focus);
    expect(l.path.length).toBeGreaterThan(0);
    expect(l.a && l.q && l.note).toBeTruthy();
    expect(new Set(l.words.map((w) => w.ko)).size).toBe(l.words.length);
  }
  expect(soundRules).toHaveLength(30);
  expect(prompts(10)).toContain("물 주세요.");
});

it("v druhej lekcii rozlišuje o a u pri čítaní, písaní aj výbere zvuku", () => {
  const lesson = lessons[1];
  expect(lesson.path.join("")).toBe("ㅗ오ㅜ우이");
  expect(lesson.focus).toBe("오이");
  expect(lesson.roman).toBe("o-i");
  expect(lesson.contrast).toEqual(["오", "우"]);
  expect(lesson.path.map(nameOf)).toEqual(["오", "오", "우", "우", "이"]);
  expect(["ㅗ", "ㅜ"].map(rr)).toEqual(["o", "u"]);
});
