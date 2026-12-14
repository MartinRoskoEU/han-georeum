export const L = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ",
  V = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ",
  T = "·ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";
export const groups = [
  "ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ",
  "ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ",
  "ㄲㄸㅃㅆㅉ",
  "ㅐㅒㅔㅖㅘㅙㅚㅝㅞㅟㅢ",
  T.slice(1),
];
export const titles = [
  "Základné samohlásky",
  "Základné spoluhlásky",
  "Napäté spoluhlásky",
  "Ďalšie samohlásky",
  "Zakončenia · 받침",
];
const names =
  "기역 쌍기역 니은 디귿 쌍디귿 리을 미음 비읍 쌍비읍 시옷 쌍시옷 이응 지읒 쌍지읒 치읓 키읔 티읕 피읖 히읗".split(
    " ",
  );
const hints =
  "Vzadu na jazyku ako pri k, s malým prídychom. Medzi samohláskami môže znieť bližšie ku g.|Napni hrdlo a vyslov krátke pevné k bez výrazného výdychu.|Jazyk sa dotýka ďasien za hornými zubami ako pri n.|Jazyk opri za horné zuby. Medzi samohláskami môže znieť ako d.|Napäté t bez silného výdychu.|Medzi samohláskami sa špička jazyka raz krátko dotkne ďasien. Na konci znie bližšie k l.|Spoj pery a nechaj vzduch prúdiť nosom ako pri m.|Spoj pery ako pri p. Medzi samohláskami môže znieť ako b.|Pevné napäté p s malým výdychom.|Ako s, pred ㅣ a samohláskami s j sa blíži k š.|Napäté výrazné s.|Na začiatku iba drží miesto pred samohláskou. Na konci znie ako nosová hláska v slove banka pred k.|Zvuk medzi č a dž s malým prídychom.|Krátke napäté č bez výrazného výdychu.|Č so silnejším výdychom.|K s výrazným prídychom. Skús pred ústami udržať kúsok papiera.|T so silným výdychom.|P so silným výdychom.|Ľahký výdych podobný h. Vedľa niektorých spoluhlások spôsobuje prídych.".split(
    "|",
  );
const vowelHints =
  "Otvor ústa ako pri a.|Dnes často znie podobne ako ㅔ. Všímaj si pravopis.|Krátke j a hneď a.|Spojenie j a ㅐ.|Otvor ústa viac ako pri o, pery nezaokrúhli. Slovenčina nemá presnú zhodu.|Približne slovenské e.|Začni krátkym j a prejdi do ㅓ.|Približne je.|Zaokrúhli pery do úzkeho o.|Plynulo prejdi z o do a.|Začni so zaokrúhlenými perami a prejdi do ㅐ.|Často znie podobne ako ㅞ.|Približne jo.|Pery našpúľ ako pri u.|Začni u a prejdi do ㅓ.|Spoj u a e do jednej slabiky.|Začni so zaokrúhlenými perami a prejdi k i.|Približne ju.|Jazyk zdvihni ako pri u, no pery nechaj uvoľnené a nezaokrúhlené.|Plynulo spoj ㅡ a ㅣ. Výslovnosť závisí aj od pozície.|Približne slovenské i.".split(
    "|",
  );
export const compounds: Record<string, string> = {
  ㄲ: "ㄱㄱ",
  ㄸ: "ㄷㄷ",
  ㅃ: "ㅂㅂ",
  ㅆ: "ㅅㅅ",
  ㅉ: "ㅈㅈ",
  ㄳ: "ㄱㅅ",
  ㄵ: "ㄴㅈ",
  ㄶ: "ㄴㅎ",
  ㄺ: "ㄹㄱ",
  ㄻ: "ㄹㅁ",
  ㄼ: "ㄹㅂ",
  ㄽ: "ㄹㅅ",
  ㄾ: "ㄹㅌ",
  ㄿ: "ㄹㅍ",
  ㅀ: "ㄹㅎ",
  ㅄ: "ㅂㅅ",
  ㅐ: "ㅏㅣ",
  ㅒ: "ㅑㅣ",
  ㅔ: "ㅓㅣ",
  ㅖ: "ㅕㅣ",
  ㅘ: "ㅗㅏ",
  ㅙ: "ㅗㅐ",
  ㅚ: "ㅗㅣ",
  ㅝ: "ㅜㅓ",
  ㅞ: "ㅜㅔ",
  ㅟ: "ㅜㅣ",
  ㅢ: "ㅡㅣ",
};
export function assemble(l: string, v: string, t = "") {
  if (
    l.length !== 1 ||
    v.length !== 1 ||
    t.length > 1 ||
    !L.includes(l) ||
    !V.includes(v) ||
    !T.includes(t)
  )
    throw Error("Neplatná slabika");
  return String.fromCharCode(
    44032 + (L.indexOf(l) * 21 + V.indexOf(v)) * 28 + T.indexOf(t),
  );
}
export function split(s: string) {
  const n = s.normalize("NFC").charCodeAt(0) - 44032;
  if (!(n >= 0 && n < 11172)) return [s];
  return [
    L[Math.floor(n / 588)],
    V[Math.floor(n / 28) % 21],
    n % 28 ? T[n % 28] : "",
  ].filter(Boolean);
}
export const nameOf = (x: string): string =>
  V.includes(x) && x
    ? assemble("ㅇ", x)
    : (names[L.indexOf(x)] ??
      (compounds[x] ? [...compounds[x]].map(nameOf).join(" ") : x));
export function hint(x: string, end = false): string {
  if (end) {
    const consonant = [
      "ㄱㄲㅋㄳㄺ",
      "ㄴㄵㄶ",
      "ㄷㅅㅆㅈㅊㅌㅎ",
      "ㄹㄼㄽㄾㅀ",
      "ㅁㄻ",
      "ㅂㅍㅄㄿ",
      "ㅇ",
    ].findIndex((g) => g.includes(x));
    return (
      (compounds[x]
        ? "Zápis " + compounds[x].split("").join(" + ") + ". "
        : "") +
      "Na konci pred pauzou zvyčajne " +
      [
        "zastav prúd vzduchu vzadu ako pri k",
        "vyslov n",
        "zastav vzduch ako pri t",
        "vyslov l",
        "vyslov m",
        "zavri pery ako pri p",
        "vyslov nosové ng",
      ][consonant] +
      ". Nepridávaj samohlásku. V spojení sa zvuk môže zmeniť."
    );
  }
  return hints[L.indexOf(x)] ?? vowelHints[V.indexOf(x)] ?? hint(x, true);
}
export const rr = (x: string) =>
  "g kk n d tt r m b pp s ss – j jj ch k t p h".split(" ")[L.indexOf(x)] ??
  "a ae ya yae eo e yeo ye o wa wae oe yo u wo we wi yu eu ui i".split(" ")[
    V.indexOf(x)
  ];
export type Point = [number, number];
export type Stroke = Point[];
// Reference paths in a 100 × 100 local coordinate system.
const basic: Record<string, number[][]> = {
  ㄱ: [[0, 0, 100, 0, 100, 100]],
  ㄴ: [[0, 0, 0, 100, 100, 100]],
  ㄷ: [
    [0, 0, 100, 0],
    [0, 0, 0, 100, 100, 100],
  ],
  ㄹ: [
    [0, 0, 100, 0, 100, 50],
    [0, 50, 100, 50],
    [0, 50, 0, 100, 100, 100],
  ],
  ㅁ: [
    [0, 0, 0, 100],
    [0, 0, 100, 0, 100, 100],
    [0, 100, 100, 100],
  ],
  ㅂ: [
    [0, 0, 0, 100],
    [100, 0, 100, 100],
    [0, 50, 100, 50],
    [0, 100, 100, 100],
  ],
  ㅅ: [
    [55, 0, 50, 34, 36, 64, 0, 100],
    [49, 41, 70, 75, 100, 100],
  ],
  ㅇ: [
    Array.from({ length: 33 }, (_, i) => [
      50 - 50 * Math.sin((i * Math.PI) / 16),
      50 - 50 * Math.cos((i * Math.PI) / 16),
    ]).flat(),
  ],
  ㅈ: [
    [0, 0, 84, 0, 68, 34, 39, 70, 0, 100],
    [54, 53, 100, 100],
  ],
  ㅋ: [
    [0, 0, 100, 0, 100, 100],
    [0, 50, 100, 50],
  ],
  ㅌ: [
    [0, 0, 100, 0],
    [0, 50, 100, 50],
    [0, 0, 0, 100, 100, 100],
  ],
  ㅍ: [
    [0, 0, 100, 0],
    [23, 0, 23, 100],
    [77, 0, 77, 100],
    [0, 100, 100, 100],
  ],
  ㅏ: [
    [0, 0, 0, 100],
    [0, 50, 100, 50],
  ],
  ㅑ: [
    [0, 0, 0, 100],
    [0, 35, 100, 35],
    [0, 65, 100, 65],
  ],
  ㅓ: [
    [0, 50, 100, 50],
    [100, 0, 100, 100],
  ],
  ㅕ: [
    [0, 35, 100, 35],
    [0, 65, 100, 65],
    [100, 0, 100, 100],
  ],
  ㅗ: [
    [50, 0, 50, 100],
    [0, 100, 100, 100],
  ],
  ㅛ: [
    [32, 0, 32, 100],
    [68, 0, 68, 100],
    [0, 100, 100, 100],
  ],
  ㅜ: [
    [0, 0, 100, 0],
    [50, 0, 50, 100],
  ],
  ㅠ: [
    [0, 0, 100, 0],
    [32, 0, 32, 100],
    [68, 0, 68, 100],
  ],
  ㅡ: [[0, 50, 100, 50]],
  ㅣ: [[50, 0, 50, 100]],
};
basic["ㅊ"] = [
  [29, 0, 71, 0],
  ...basic["ㅈ"].map((s) => s.map((v, i) => (i % 2 ? 24 + v * 0.76 : v))),
];
basic["ㅎ"] = [
  [29, 0, 71, 0],
  [0, 22, 100, 22],
  basic["ㅇ"][0].map((v, i) => (i % 2 ? 36 + v * 0.64 : 10 + v * 0.8)),
];
export function layout(s: string) {
  const paths: Stroke[] = [];
  function draw(c: string, x: number, y: number, w: number, h: number) {
    const pair = compounds[c];
    if (pair) {
      if ("ㅘㅙㅚㅝㅞㅟㅢ".includes(c)) {
        draw(pair[0], x, y + h * 0.63, w * 0.56, h * 0.37);
        draw(pair[1], x + w * 0.64, y, w * 0.36, h);
        return;
      }
      draw(pair[0], x, y, w * 0.43, h);
      draw(pair[1], x + w * 0.57, y, w * 0.43, h);
      return;
    }
    for (const a of basic[c] ?? [])
      paths.push(
        Array.from({ length: a.length / 2 }, (_, i) => [
          x + (w * a[i * 2]) / 100,
          y + (h * a[i * 2 + 1]) / 100,
        ]),
      );
  }
  const [l, v, t] = split(s);
  if (!v) {
    if ("ㅏㅓㅑㅕ".includes(l)) draw(l, 35, 13, 30, 74);
    else if ("ㅗㅜㅛㅠ".includes(l)) draw(l, 13, 35, 74, 30);
    else draw(l, 17, 17, 66, 66);
  } else {
    const h = t ? 49 : 78,
      y = t ? 9 : 11;
    if ("ㅗㅛㅜㅠㅡ".includes(v)) {
      draw(l, 26, y, 48, h * 0.5);
      draw(v, 10, y + h * 0.65, 80, h * 0.35);
    } else if ("ㅘㅙㅚㅝㅞㅟㅢ".includes(v)) {
      draw(l, 13, y + 2, 35, h * 0.48);
      draw(v, 6, y, 89, h);
    } else {
      const wide = "ㅐㅒㅔㅖ".includes(v);
      draw(l, 9, y + h * 0.13, wide ? 35 : 42, h * 0.74);
      draw(v, wide ? 51 : 59, y, wide ? 42 : 32, h);
    }
    if (t) draw(t, 21, 66, 58, 25);
  }
  return paths;
}
export function sample(s: Stroke, n = 28): Stroke {
  const d = [0];
  for (let i = 1; i < s.length; i++)
    d.push(d[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
  let j = 1;
  return Array.from({ length: n }, (_, i) => {
    const t = (d[d.length - 1] * i) / (n - 1);
    while (j < d.length - 1 && d[j] < t) j++;
    const f = (t - d[j - 1]) / (d[j] - d[j - 1] || 1),
      a = s[j - 1],
      b = s[j] || a;
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  });
}
const dist = (a: Stroke, b: Stroke) =>
  a.reduce((sum, [x, y], i) => sum + Math.hypot(x - b[i][0], y - b[i][1]), 0) /
  a.length;
export function grade(
  paths: Stroke[],
  symbol: string,
  free = false,
  threshold = 80,
) {
  const expected = layout(symbol).map((p) => sample(p)),
    actual = paths.filter((p) => p.length > 1).map((p) => sample(p));
  const n = expected.length;
  if (!n || !actual.length || n !== actual.length)
    return {
      score: 0,
      tip:
        "Skontroluj počet ťahov. Vzor má " +
        n +
        ", na ploche je " +
        actual.length +
        ". Porovnaj aj miesta, kde dvíhaš prst.",
    };
  let shape = 0,
    pos = 0,
    order = 0,
    dir = 0,
    worst = 0;
  const used = new Set<number>();
  for (const [i, p] of actual.entries()) {
    const matches = expected.map((q, j) => {
      const a = dist(p, q),
        b = dist(p, [...q].reverse());
      return { j, err: Math.min(a, b), rev: b < a };
    });
    const { j, err, rev } = matches
      .filter((m) => !used.has(m.j))
      .sort((a, b) => a.err - b.err)[0];
    used.add(j);
    const q = rev ? [...expected[j]].reverse() : expected[j];
    const center = (r: Stroke): Stroke =>
      r.map(([x, y]) => [x - r[0][0], y - r[0][1]]);
    shape += Math.max(0, 1 - dist(center(p), center(q)) / 29);
    pos += Math.max(0, 1 - err / 27);
    order += +(j === i);
    dir += +!rev;
    worst = Math.max(worst, err);
  }
  const mix = free ? [42, 32, 8, 8] : [35, 25, 15, 15];
  let score = Math.round(
    10 + (shape * mix[0] + pos * mix[1] + order * mix[2] + dir * mix[3]) / n,
  );
  if (worst > 23 || shape / n < 0.42 || pos / n < 0.4)
    score = Math.min(score, 59);
  const opposite: Record<string, string> = {
    ㅏ: "ㅓ",
    ㅓ: "ㅏ",
    ㅗ: "ㅜ",
    ㅜ: "ㅗ",
    ㅑ: "ㅕ",
    ㅕ: "ㅑ",
    ㅠ: "ㅛ",
    ㅛ: "ㅠ",
  };
  if (opposite[symbol]) {
    const error = (model: Stroke[]) =>
      actual.reduce((t, p) => t + Math.min(...model.map((q) => dist(p, q))), 0);
    if (
      error(layout(opposite[symbol]).map((p) => sample(p))) + 3 <
      error(expected)
    )
      return {
        score: 30,
        tip:
          "Tvar pripomína " +
          opposite[symbol] +
          ". Skontroluj, na ktorú stranu smeruje krátky ťah.",
      };
  }
  return {
    score,
    tip:
      score < threshold && dir === n && order === n
        ? "Porovnaj veľkosť a polohu ťahov s predlohou."
        : dir < n
          ? "Skontroluj smer ťahov podľa animácie."
          : order < n
            ? "Skús dodržať poradie ťahov."
            : "Tvar sa podobá na vzor. Skús ho napísať aj spamäti.",
  };
}
