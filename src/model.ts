import { openDB } from "idb";
import { lessons } from "./course";
export const skills = [
  "Význam",
  "Čítanie",
  "Rukopis",
  "Počúvanie",
  "Rozhovor",
  "Výslovnosť",
];
export const day = (now = new Date()) =>
  [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
export type Card = {
  step: number;
  due: number;
  errors: number;
  attempts: number;
  points: number;
};
export type Progress = {
  version: 3;
  paths: Record<number, number>;
  name: string;
  goal: number;
  dark: boolean;
  large: boolean;
  calm: boolean;
  left: boolean;
  pen: boolean;
  grid: boolean;
  width: number;
  writingThreshold: 80 | 90;
  readWriting: boolean;
  writingModes: Record<number, number>;
  history: boolean;
  ink: string[];
  seconds: Record<string, number>;
  lesson: number;
  steps: Record<number, number>;
  finished: number[];
  reviews: Record<string, Card>;
  scores: Record<string, number>;
  backup: number;
};
export function fresh(): Progress {
  return {
    version: 3,
    paths: {},
    name: "",
    goal: 25,
    dark: false,
    large: false,
    calm: false,
    left: false,
    pen: false,
    grid: true,
    width: 3,
    writingThreshold: 80,
    readWriting: true,
    writingModes: {},
    history: false,
    ink: [],
    seconds: {},
    lesson: 1,
    steps: {},
    finished: [],
    reviews: {},
    scores: {},
    backup: 0,
  };
}
const numeric = (n: unknown): n is number =>
  typeof n === "number" && Number.isFinite(n) && n >= 0;
function entries(v: unknown) {
  if (!v || typeof v !== "object" || Array.isArray(v)) throw Error();
  return Object.entries(v);
}
export function restore(text: string): Progress {
  const d = JSON.parse(text),
    base = fresh();
  const id = (n: number) => Number.isInteger(n) && n > 0 && n <= lessons.length;
  if (d.version === 1) {
    d.version = 2;
    d.paths = {};
  }
  if (d.version === 2) {
    // Published v2 positions refer to the old, deduplicated character paths.
    const oldPaths: Record<string, string> = { 2: "ㅗㅜ오이", 8: "ㄹㅁㅜ무물" };
    for (const [id, at] of entries(d.paths)) {
      if (!Object.hasOwn(oldPaths, id)) continue;
      if (!Number.isInteger(at) || at < 0 || at >= oldPaths[id].length)
        throw Error("Neplatná záloha");
      d.paths[id] = lessons[+id - 1].path.indexOf(oldPaths[id][at]);
    }
    d.version = 3;
  }
  if (d.writingThreshold === undefined) d.writingThreshold = base.writingThreshold;
  if (d.readWriting === undefined) d.readWriting = base.readWriting;
  if (d.writingModes === undefined) d.writingModes = {};
  if (
    ![80, 90].includes(d.writingThreshold) ||
    entries(d.writingModes).some(([k, v]) => !id(+k) || ![1, 2, 3, 4, 5].includes(v)) ||
    entries(d.paths).some(
      ([k, v]) =>
        !id(+k) ||
        !Number.isInteger(v) ||
        v < 0 ||
        v >= lessons[+k - 1].path.length,
    ) ||
    d.version !== 3 ||
    !id(d.lesson) ||
    Object.keys(base).some(
      (k) => typeof d[k] !== typeof base[k as keyof Progress],
    ) ||
    Object.keys(d).some((k) => !Object.hasOwn(base, k)) ||
    d.name.length > 42 ||
    ![5, 15, 25, 45].includes(d.goal) ||
    !numeric(d.width) ||
    d.width < 1 ||
    d.width > 8 ||
    !Array.isArray(d.finished) ||
    !d.finished.every(id) ||
    !Array.isArray(d.ink) ||
    d.ink.length > 20 ||
    d.ink.some(
      (x: string) =>
        typeof x !== "string" ||
        !/^data:image\/png;base64,[a-z0-9+/=]+$/i.test(x),
    ) ||
    entries(d.steps).some(
      ([k, v]) => !id(+k) || !Number.isInteger(v) || v < 0 || v > 7,
    ) ||
    entries(d.seconds).some(
      ([k, v]) => !/^\d{4}-\d\d-\d\d$/.test(k) || !numeric(v),
    ) ||
    entries(d.scores).some(
      ([k, v]) => !numeric(v) || v > 100 || !/^[a-z0-9-]+$/.test(k),
    ) ||
    entries(d.reviews).some(
      ([k, c]) =>
        !/^[0-5]:[가-힣ㄱ-ㅎㅏ-ㅣ ,.?!]+$/.test(k) ||
        !["step", "due", "errors", "attempts", "points"].every((p) =>
          numeric(c[p]),
        ) ||
        !Number.isInteger(c.step) ||
        c.step > 7 ||
        !c.attempts,
    )
  )
    throw Error("Neplatná záloha");
  return d;
}
export const intervals = [0, 1, 3, 7, 14, 30, 60, 120];
export function revise(
  last: Card | undefined,
  quality: number,
  now = Date.now(),
): Card {
  const step =
    quality === 0
      ? 0
      : quality === 1
        ? 1
        : Math.min(7, (last?.step ?? 0) + quality - 1);
  return {
    step,
    due: now + (step ? intervals[step] * 86400000 : 60000),
    attempts: (last?.attempts ?? 0) + 1,
    points: (last?.points ?? 0) + [0, 0.4, 1, 1][quality],
    errors: (last?.errors ?? 0) + Number(quality === 0),
  };
}
export const keyFor = (s: number, x: string) => s + ":" + x;
export const db =
  typeof indexedDB === "undefined"
    ? undefined
    : openDB("han-georeum-1", 1, {
        upgrade(db) {
          db.createObjectStore("progress");
          db.createObjectStore("audio");
        },
      });
export async function save(p: Progress) {
  if (!db) throw Error();
  await (await db).put("progress", p, "main");
}
// A second window may have saved newer progress and closed before activation.
export async function saveBeforeUpdate(p: Progress, lastSaved: Progress) {
  if (!db) throw Error();
  const tx = (await db).transaction("progress", "readwrite");
  const stored = await tx.store.get("main");
  if (stored && JSON.stringify(stored) !== JSON.stringify(lastSaved)) return false;
  await tx.store.put(p, "main");
  await tx.done;
  return true;
}
export async function loadProgress() {
  if (!db) throw Error();
  const tx = (await db).transaction("progress", "readwrite");
  const original = await tx.store.get("main");
  if (!original) return { progress: fresh(), migrated: false };
  const p = restore(JSON.stringify(original));
  const migrated = original.version !== p.version;
  if (migrated) {
    await tx.store.put(original, "before-migration");
    await tx.store.put(p, "main");
  }
  await tx.done;
  return { progress: p, migrated };
}
export function download(p: Progress) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(p)], { type: "application/json" }),
  );
  a.download = "pokrok-" + day() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
async function parseAudio(file: Blob) {
  if (file.size > 300_000_000) throw Error();
  const { unzipSync, strFromU8 } = await import("fflate");
  let bytes = 0;
  const files = unzipSync(new Uint8Array(await file.arrayBuffer()), {
    filter(e) {
      bytes += e.originalSize;
      if (
        bytes > 350_000_000 ||
        e.originalSize > 4_000_000 ||
        !/^([a-z0-9_-]+\.mp3|manifest\.json)$/.test(e.name)
      )
        throw Error();
      return true;
    },
  });
  const m = JSON.parse(strFromU8(files["manifest.json"]));
  if (
    m.version !== 1 ||
    !Array.isArray(m.clips) ||
    !m.clips.length ||
    m.clips.length > 5000
  )
    throw Error();
  const clips = new Map<string, Blob>();
  const names = new Set<string>();
  for (const { text, file: name } of m.clips) {
    const data = files[name];
    if (
      !data ||
      names.has(name) ||
      data.length < 100 ||
      !name.endsWith(".mp3") ||
      typeof text !== "string" ||
      !/^[가-힣ㄱ-ㅎㅏ-ㅣ ,.?!]+$/.test(text) ||
      !text.trim() ||
      text.length > 300 ||
      clips.has(text) ||
      !(
        (data[0] === 73 && data[1] === 68 && data[2] === 51) ||
        (data[0] === 255 && data[1] >= 224)
      )
    )
      throw Error();
    names.add(name);
    clips.set(text, new Blob([new Uint8Array(data)], { type: "audio/mpeg" }));
  }
  if (names.size + 1 !== Object.keys(files).length) throw Error();
  return clips;
}

// Private build assets live in the service worker cache, separate from manual imports.
export const included = new Map<string, Blob>();
export async function loadIncludedAudio() {
  const src = document.querySelector<HTMLMetaElement>('meta[name="included-audio"]')?.content;
  if (!src) return;
  const response = await fetch(src);
  if (!response.ok) throw Error("Chýba vstavaný zvuk");
  const clips = await parseAudio(await response.blob());
  clips.forEach((value,key) => included.set(key,value));
}
export function audioKeys(imported:IDBValidKey[]) {
  return [...new Set([...included.keys(), ...imported.map(String)])];
}
export async function audioImport(file: File) {
  if (!db) throw Error();
  const clips = await parseAudio(file);
  const tx = (await db).transaction("audio", "readwrite");
  await Promise.all([...clips].map(([key, b]) => tx.store.put(b, key)));
  await tx.done;
}
