import { useEffect, useState } from "react";
import {
  ChevronRight,
  Search,
  Download,
  Upload,
  Volume2,
  PenLine,
} from "lucide-react";
import { included, audioImport, day, db, download, restore, skills } from "./model";
import type { Progress } from "./model";
import { lessons, soundRules, vocab } from "./course";
import { useApp } from "./context";
import { Recorder, Sound } from "./Audio";
import { Sentence } from "./Learn";
import { split } from "./hangul";

export function Library({ tab = 0 }: { tab?: number }) {
  const { go, update } = useApp();
  const [active, set] = useState(tab),
    [query, type] = useState("");
  const match = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  const lists = [
    vocab.map((w) => [
      w.ko,
      w.sk,
      w.part +
        " · Lekcia " +
        w.id +
        (w.reading
          ? " · Výslovnosť [" + w.reading + "]"
          : " · Výslovnosť čaká na kontrolu"),
    ]),
    lessons.map((l) => [l.a, l.as, l.note]),
    soundRules.map(([k, a, h]) => [k, "[" + a + "]", h]),
    lessons.map((l) => [l.q, l.qs, l.a + " · " + l.as]),
  ];
  const shown = lists[active].filter((row) =>
    match(row.join(" ")).includes(match(query.trim())),
  );
  return (
    <div className="panel stack">
      <label className="search">
        <Search />
        <input
          placeholder="Hľadaj po slovensky alebo kórejsky"
          aria-label="Hľadať"
          value={query}
          onChange={(e) => type(e.target.value)}
        />
      </label>
      <div className="row wrap">
        {["Slová", "Gramatika", "Výslovnosť", "Rozhovory"].map((t, i) => (
          <button
            key={i}
            aria-pressed={i === active}
            className="chip"
            onClick={() => set(i)}
          >
            {t}
          </button>
        ))}
      </div>
      {active === 1 && !query && <Sentence />}
      {active === 3 && !query && (
        <button
          className="primary"
          onClick={() => go("Rozhovor", { target: "cafe" })}
        >
          V kaviarni · celý rozhovor
          <ChevronRight />
        </button>
      )}
      <small>Počet výsledkov · {shown.length}</small>
      <div>
        {shown.map(([k, sk, n], i) => (
          <details key={k + active + n + i} className="entry">
            <summary className="row">
              <strong className="glyph" lang="ko">
                {k}
              </strong>
              <span className="grow">{sk}</span>
              <ChevronRight />
            </summary>
            <div className="stack">
              <p>{n}</p>
              <div className="row wrap">
                {[...k]
                  .filter((c) => split(c).length > 1)
                  .map((c, j) => (
                    <button
                      className="chip"
                      lang="ko"
                      key={j}
                      onClick={() => go("Písanie", { target: c })}
                    >
                      {c} · {split(c).join(" + ")}
                    </button>
                  ))}
              </div>
              <Sound text={k} full />
              {active === 0 && (
                <button
                  className="soft"
                  onClick={() => go("Opakovanie", { target: k })}
                >
                  Precvičiť význam
                </button>
              )}
              <button
                className="soft"
                onClick={() => go("Písanie", { target: k })}
              >
                <PenLine />
                Precvičiť zápis
              </button>
              {active === 3 && (
                <button
                  className="primary"
                  onClick={() => {
                    update({
                      lesson: lessons.find(
                        (l) => l.q === k && n.startsWith(l.a),
                      )!.id,
                    });
                    go("Rozhovor");
                  }}
                >
                  Začať rozhovor
                </button>
              )}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
export function Stats() {
  const { p, go } = useApp();
  const pairs = Object.entries(p.reviews);
  return (
    <div className="columns">
      <div className="panel stack">
        <h2>Moje schopnosti</h2>
        {skills.map((s, i) => {
          const a = pairs.filter(([k]) => k.startsWith(i + ":")),
            percent = a.length
              ? Math.round(
                  (a.reduce((sum, [, c]) => sum + c.points / c.attempts, 0) *
                    100) /
                    a.length,
                )
              : 0;
          return (
            <div key={s}>
              <div className="row between">
                <b>{s}</b>
                <small>{a.length ? percent + " %" : "Bez pokusov"}</small>
              </div>
              <progress max="100" value={percent} />
            </div>
          );
        })}
        <p>
          Priemer úspešnosti precvičených položiek. Pokus s pomocou sa počíta
          čiastočne.
        </p>
        <button className="soft" onClick={() => go("Opakovanie")}>
          Zopakovať učivo
        </button>
        <h2>Výsledky skúšok</h2>
        {!Object.keys(p.scores).length && <p>Zatiaľ bez skúšok.</p>}
        {Object.entries(p.scores).map(([k, v]) => (
          <div key={k}>
            {k
              .replace("module-", "Modul ")
              .replace("check-", "Po lekcii ")
              .replace("hangul", "Hangul")
              .replace("write", "Rukopis")
              .replace("final", "Rozhovory")
              .replace("sound", "Výslovnosť")
              .replace("dictate", "Diktát")}{" "}
            · {v} %
          </div>
        ))}
      </div>
      <div className="panel stack">
        <h2>Denník učenia</h2>
        <p>
          Dokončené lekcie · {p.finished.length} z {lessons.length}
        </p>
        {Object.entries(p.seconds)
          .sort()
          .reverse()
          .slice(0, 30)
          .map(([d, v]) => (
            <div className="row between" key={d}>
              <b>{d === day() ? "Dnes" : d.split("-").reverse().join(". ")}</b>
              <span>
                {Math.floor(v / 60)} min {v % 60} s
              </span>
            </div>
          ))}
        {!!p.ink.length && (
          <>
            <h2>Moje posledné ťahy</h2>
            <div className="letters">
              {p.ink.map((s, i) => (
                <img key={i} src={s} alt="Ukážka rukopisu" width="60" />
              ))}
            </div>
            <button onClick={() => go("Nastavenia")}>Spravovať históriu</button>
          </>
        )}
        <h2>Na čom pracujem</h2>
        {pairs
          .sort((a, b) => a[1].due - b[1].due)
          .slice(0, 30)
          .map(([k, c]) => (
            <div className="row between" key={k}>
              <span>
                {k.split(":")[1]} · {skills[+k[0]]}
              </span>
              <small>
                {Math.round((100 * c.points) / c.attempts)} % ·{" "}
                {new Date(c.due).toLocaleDateString("sk")}
              </small>
            </div>
          ))}
      </div>
    </div>
  );
}
export function Settings() {
  const { p, update, audio, refresh, go } = useApp();
  const [message, set] = useState(""),
    [pending, ask] = useState<Progress>(),
    [storage, show] = useState("");
  useEffect(() => {
    navigator.storage
      ?.estimate?.()
      .then((x) =>
        show(
          Math.round((x.usage || 0) / 1e6) +
            " MB z dostupných " +
            Math.round((x.quota || 0) / 1e6) +
            " MB",
        ),
      );
  }, [audio]);
  async function read(file: File, isAudio: boolean) {
    set("Kontrolujem súbor…");
    ask(undefined);
    try {
      if (isAudio) {
        await audioImport(file);
        await refresh();
        set("Zvukový balík je pripravený.");
      } else {
        if (file.size > 15e6) throw Error();
        ask(restore(await file.text()));
        set(
          "Záloha je platná. Pred obnovením si môžeš uložiť aktuálny pokrok.",
        );
      }
    } catch {
      set(
        "Súbor sa nepodarilo načítať. Skontroluj formát, verziu a miesto v zariadení.",
      );
    }
  }
  const input = (sound = false) => (
    <label className="soft file">
      <Upload />
      {sound ? "Importovať balík ZIP" : "Importovať pokrok"}
      <input
        type="file"
        accept={sound ? ".zip" : ".json"}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void read(f, sound);
          e.target.value = "";
        }}
      />
    </label>
  );
  const check = (
    key: "left" | "pen" | "grid" | "calm" | "dark" | "history" | "large" | "readWriting",
    title: string,
  ) => (
    <label className="row between toggle">
      {title}
      <input
        type="checkbox"
        checked={p[key]}
        onChange={(e) => update({ [key]: e.target.checked })}
      />
    </label>
  );
  return (
    <div className="columns">
      <div className="stack">
        <section className="panel stack">
          <h2>Osobný profil</h2>
          <label>
            Meno
            <input
              value={p.name}
              placeholder="Tvoje meno"
              maxLength={42}
              onChange={(e) => update({ name: e.target.value })}
            />
          </label>
          <label>
            Denný cieľ
            <select
              value={p.goal}
              onChange={(e) => update({ goal: +e.target.value })}
            >
              {[5, 15, 25, 45].map((n) => (
                <option key={n} value={n}>
                  {n} minút
                </option>
              ))}
            </select>
          </label>
          {check("dark", "Tmavý režim")}
          {check("large", "Väčší text")}
          {check("calm", "Vypnúť animácie")}
          <button className="soft" onClick={() => go("Pokrok")}>
            Môj pokrok
            <ChevronRight />
          </button>
        </section>
        <section className="panel stack">
          <h2>Písanie</h2>
          {check("readWriting", "Po správnom zápise prečítať znak aj celé slovo")}
          <label>
            Automaticky pokračovať pri zhode
            <select
              value={p.writingThreshold}
              onChange={(e) => update({ writingThreshold: e.target.value === "90" ? 90 : 80 })}
            >
              <option value="80">80 % · bežný tréning</option>
              <option value="90">90 % · presný rukopis</option>
            </select>
          </label>
          {check("grid", "Vodiace čiary")}
          {check("left", "Ovládanie pre ľavákov")}
          {check("pen", "Písať iba dotykovým perom")}
          <label>
            Hrúbka atramentu · {p.width}
            <input
              type="range"
              min="1"
              max="8"
              value={p.width}
              onChange={(e) => update({ width: +e.target.value })}
            />
          </label>
          {check("history", "Uložiť posledných 20 ukážok")}
          {!!p.ink.length && (
            <button
              className="soft"
              onClick={() => {
                if (confirm("Vymazať ukážky rukopisu?")) update({ ink: [] });
              }}
            >
              Vymazať ukážky
            </button>
          )}
        </section>
      </div>
      <div className="stack">
        <section className="panel stack">
          <h2>Zvukové balíky</h2>
          {included.size>0 && <p>Hlas Sori od elevenlabs.io · lekcie 1 až 10 · {included.size} vstavaných nahrávok. Zvuk je súčasťou aplikácie.</p>}
          <p>Počet dostupných nahrávok · {audio.length}</p>
          {included.size ? <details><summary>Pridať ďalšie nahrávky</summary>{input(true)}</details> : input(true)}
          {audio.length > 0 && (
            <>
              <button className="primary" onClick={() => go("Počúvanie")}>
                <Volume2 />
                Počúvať
              </button>
              {audio.length>included.size && <button
                className="text"
                onClick={async () => {
                  if (
                    confirm("Odstrániť iba ručne importované nahrávky?")
                  ) {
                    await (await db)?.clear("audio");
                    await refresh();
                  }
                }}
              >
                Odstrániť importované nahrávky
              </button>}
            </>
          )}
          <Recorder />
        </section>
        {message && (
          <div className="hint" role="status" aria-label="Správa o súbore">
            {message}
          </div>
        )}
        <section className="panel stack">
          <h2>Záloha pokroku</h2>
          <p>
            Pokrok je uložený iba na tomto zariadení. Exportuj si ho aj s
            nastaveniami a ukážkami rukopisu. Pôvodný zvukový balík si odlož
            osobitne.
          </p>
          <button
            className="soft"
            onClick={() => {
              download(p);
              update({ backup: p.finished.length });
            }}
          >
            <Download />
            Exportovať pokrok
          </button>
          {input()}
          {pending && (
            <>
              <button
                className="primary"
                onClick={() => {
                  update(pending);
                  ask(undefined);
                  set("Pokrok je obnovený.");
                }}
              >
                Nahradiť pokrok · {pending.finished.length} z {lessons.length} lekcií
              </button>
              <button onClick={() => ask(undefined)}>Zrušiť</button>
            </>
          )}
          <small>{storage}</small>
          <button
            className="text"
            onClick={async () =>
              set(
                (await navigator.storage?.persist?.())
                  ? "Trvalé úložisko je povolené. Zálohuj aj naďalej."
                  : "Prehliadač trvalé úložisko nepovolil. Pravidelne zálohuj.",
              )
            }
          >
            Požiadať o trvalé úložisko
          </button>
        </section>
        <section className="panel stack">
          <h2>Inštalácia na telefón</h2>
          <p>
            V Chrome na Androide otvor ponuku ⋮ a vyber „Pridať na plochu“ alebo
            „Inštalovať aplikáciu“. Na iPhone v Safari vyber Zdieľať a Pridať na
            plochu.
          </p>
          <small>
            Počkaj na potvrdenie, že offline obsah je pripravený. Všetky
            cvičenia zostávajú v zariadení.
          </small>
        </section>
      </div>
    </div>
  );
}
