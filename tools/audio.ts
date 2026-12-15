import fs from "node:fs";
import { strToU8, zipSync } from "fflate";
import { prompts } from "../src/course.ts";
fs.mkdirSync(".local", { recursive: true });
const list = prompts(10);
fs.writeFileSync(
  ".local/pilot.json",
  JSON.stringify(
    list.map((text) => ({ text, status: "návrh" })),
    null,
    2,
  ),
);
console.log(
  "Pilot ·",
  list.length,
  "textov, spolu",
  list.join("").length,
  "znakov. Bez volania API.",
);
const src = ".local/Sori-test-ko.mp3";
if (fs.existsSync(src)) {
  const manifest = {
    version: 1,
    clips: [
      {
        text: "안녕하세요, 소리예요. 오늘 기분은 어때요?",
        file: "sample.mp3",
        status: "ukážka",
      },
    ],
  };
  fs.writeFileSync(
    ".local/Sori-ukazka.zip",
    zipSync(
      {
        "manifest.json": strToU8(JSON.stringify(manifest)),
        "sample.mp3": fs.readFileSync(src),
      },
      { level: 0 },
    ),
  );
}
