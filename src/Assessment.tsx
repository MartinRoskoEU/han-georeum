import { useState } from "react";
import { useApp } from "./context";
import { lessons, soundRules } from "./course";
import { Dialogue, Choice } from "./Exercises";
import { Pad } from "./Writing";
import { Sound } from "./Audio";
import { L, V, nameOf } from "./hangul";

export const skillExams = [
  ["write", "Samostatné písanie", 90],
  ["sound", "Pravidlá výslovnosti", 80],
  ["dictate", "Diktát", 85],
  ["final", "Záverečné rozhovory", 80],
] as const;
const scenarios = [52, 57, 61, 64, 69, 75, 82, 85, 87, 94, 114, 118];
const letters = [...(L + V)];
export function Assessment({ code }: { code: string }) {
  const { audio, p, record, update, go } = useApp();
  const [, label, min] = skillExams.find((e) => e[0] === code)!;
  const [i, next] = useState(0),
    [points, set] = useState(0);
  const [items] = useState(() =>
    code === "write"
      ? letters
      : code === "sound"
        ? soundRules.map((r) => r[0])
        : code === "final"
          ? scenarios.map(String)
          : audio.filter((a) => /^[가-힣]{1,6}$/.test(a)).slice(0, 20),
  );
  if (!items.length)
    return (
      <section className="panel stack">
        <p>
          Na diktát potrebuješ nahrávky slabík alebo slov. Dlhá ukážková veta
          nestačí.
        </p>
        <button className="primary" onClick={() => go("Nastavenia")}>
          Zvukové balíky
        </button>
      </section>
    );
  const x = items[i],
    lesson = lessons[Number(x) - 1],
    rule = soundRules.find((r) => r[0] === x);
  function done(q: number) {
    const total = points + Number(q >= 2);
    if (code === "final") record(4, lesson.a, q);
    if (code === "write" && q === 0) record(2, x, q);
    if (code === "sound") record(5, x, q);
    if (code === "dictate" && q === 0) record(3, x, q);
    if (i === items.length - 1)
      update({
        scores: {
          ...p.scores,
          [code]: Math.round((total * 100) / items.length),
        },
      });
    set(total);
    next(i + 1);
    scrollTo(0, 0);
  }
  return (
    <div key={i} className="panel stack">
      <h2>{label}</h2>
      {!x ? (
        <>
          <h2>
            {p.scores[code]} % ·{" "}
            {p.scores[code] >= min ? "Cieľ dosiahnutý" : "Ešte si to precvič"}
          </h2>
          <p>
            Samostatne zvládnuté úlohy · {points} z {items.length}. Výsledok
            platí iba pre precvičenú vzorku.
          </p>
          <button className="primary" onClick={() => go("Kurz")}>
            Späť na kurz
          </button>
        </>
      ) : (
        <>
          <small>
            Úloha {i + 1} z {items.length} · cieľ {min} % bez pomoci
          </small>
          <progress max={items.length} value={i} />
          {code === "write" && (
            <Pad
              target={x}
              mode={4}
              advance={done}
              meaning={"Napíš písmeno s názvom " + nameOf(x)}
            />
          )}
          {code === "dictate" && <Pad target={x} mode={5} advance={done} />}
          {code === "final" && (
            <>
              <b>{lesson.title}</b>
              <Dialogue l={lesson} done={done} independent />
            </>
          )}
          {code === "sound" && rule && (
            <>
              <Sound text={x} />
              <Choice
                task={{
                  s: 5,
                  ko: x,
                  prompt: x,
                  title: "Ako znie tento zápis?",
                  why: rule[2],
                  right: rule[1],
                  options: [
                    rule[1],
                    ...soundRules
                      .filter((r) => r[1] !== rule[1])
                      .slice(i % 22, (i % 22) + 3)
                      .map((r) => r[1]),
                  ],
                }}
                done={(ok) => done(ok ? 2 : 0)}
              />
            </>
          )}
          {code !== "sound" && (
            <button className="text" onClick={() => done(0)}>
              Neviem, preskočiť
            </button>
          )}
        </>
      )}
    </div>
  );
}
