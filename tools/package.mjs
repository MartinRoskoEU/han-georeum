import fs from "node:fs";
import { createHash } from "node:crypto";
import { PNG } from "pngjs";
for (const n of [192, 512]) {
  const png = new PNG({ width: n, height: n });
  for (let i = 0; i < n * n; i++) {
    const x = ((i % n) * 64) / n,
      y = (Math.floor(i / n) * 64) / n;
    const lines = [
      [17, 13, 28, 13],
      [11, 20, 34, 20],
      [42, 12, 42, 41],
      [42, 26, 52, 26],
      [20, 43, 20, 52],
      [20, 52, 45, 52],
    ];
    const mark =
      lines.some(
        ([l, t, r, b]) =>
          Math.hypot(
            x - Math.min(r, Math.max(l, x)),
            y - Math.min(b, Math.max(t, y)),
          ) < 2,
      ) || Math.abs(Math.hypot(x - 22.5, ((y - 31) * 8.5) / 7) - 8.5) < 2;
    png.data.set(mark ? [255, 249, 238, 255] : [190, 73, 57, 255], 4 * i);
  }
  fs.writeFileSync("dist/icon-" + n + ".png", PNG.sync.write(png));
}
for (const [folder, file] of [
  ["@fontsource/noto-sans-kr", "kr"],
  ["@fontsource-variable/noto-sans", "sk"],
])
  fs.copyFileSync(
    "node_modules/" + folder + "/LICENSE",
    "dist/OFL-" + file + ".txt",
  );
const paths = fs
  .readdirSync("dist", { recursive: true })
  .map((f) => f.replaceAll("\\", "/"))
  .filter((f) => fs.statSync("dist/" + f).isFile());
const hash = createHash("sha256");
for (const f of paths) {
  if (
    !/^(index\.html|app\.webmanifest|seal\.svg|icon-(192|512)\.png|OFL-(sk|kr)\.txt|assets\/[\w-]+\.(js|css|woff2?))$/.test(
      f,
    )
  )
    throw Error("Nepovolený výstup " + f);
  const bytes = fs.readFileSync("dist/" + f);
  if (
    /(sk_[a-z0-9]{32,}|gh[pousr]_[a-zA-Z0-9]{30,}|PRIVATE KEY-----|data:audio\/|oobCode=|Sori-test-)/i.test(
      bytes.toString("latin1"),
    ) ||
    ["ID3", "OggS", "RIFF", "fLaC"].some(
      (v) => bytes.subarray(0, v.length).toString() === v,
    )
  )
    throw Error("Zakázaný obsah " + f);
  hash.update(f).update(bytes);
}
const [release] = JSON.parse(fs.readFileSync("src/releases.json", "utf8"));
if (release.version !== JSON.parse(fs.readFileSync("package.json", "utf8")).version)
  throw Error("Verzia aplikácie nesúhlasí s históriou zmien.");
const source = fs.readFileSync("tools/sw.js", "utf8")
  .replace("__RELEASE__", () => JSON.stringify(release));
// Only the reviewed educational archive may enter the public build.
const audio = "sori-elevenlabs.io.zip";
const zip = fs.readFileSync(audio);
const audioHash = createHash("sha256").update(zip).digest("hex");
if (audioHash !==
  "4b8101990f869ae943c03edb25c78c7f1cc857e1b1dfeb7c165baa0b2f433e35")
  throw Error("Neoverený zvukový balík");
fs.writeFileSync("dist/" + audio, zip);
hash.update(audio).update(zip);
fs.writeFileSync(
  "dist/sw.js",
  source
    .replace("__AUDIO__", JSON.stringify({ file: audio, hash: audioHash }))
    .replace("__VERSION__", hash.update(source).digest("hex").slice(0, 14))
    .replace("__ASSETS__", JSON.stringify(paths)),
);
console.log(
  paths.length + 1 + " verejných súborov pripravených na offline použitie.",
);
