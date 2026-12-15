import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { PointerEvent } from "react";
import {
  Undo2,
  Trash2,
  RefreshCw,
  Expand,
  ChevronRight,
  PenLine,
  Lightbulb,
} from "lucide-react";
import {
  groups,
  titles,
  L,
  V,
  T,
  split,
  layout,
  grade,
  hint,
  assemble,
  nameOf,
  rr,
} from "./hangul";
import type { Point, Stroke } from "./hangul";
import { lessons, soundRules, vocab } from "./course";
import { Sound, readWriting } from "./Audio";
import { useApp } from "./context";

export function Diagram({
  letter,
  run = false,
  step = -1,
}: {
  letter: string;
  run?: boolean;
  step?: number;
}) {
  const { p } = useApp();
  return (
    <svg
      viewBox="0 0 100 100"
      className="diagram"
      aria-label={"Predloha " + letter}
    >
      {layout(letter).map((s, i) => (
        <g key={i}>
          <polyline
            points={s.join(" ")}
            fill="none"
            stroke={step === i ? "var(--jade)" : "currentColor"}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            className={run && !p.calm ? "animate" : ""}
            style={{ animationDelay: i * 0.65 + "s" }}
          />
          {step === i && (
            <circle cx={s[0][0]} cy={s[0][1]} r="2.6" fill="var(--red)" />
          )}
        </g>
      ))}
    </svg>
  );
}
function HieutNote() {
  return (
    <details>
      <summary>Prečo môže <span lang="ko">ㅎ</span> vyzerať inak?</summary>
      <p>
        Píš krátku vodorovnú čiarku, pod ňou dlhšiu a nakoniec krúžok.
        V tlači môže byť horná čiarka zvislá. Obe podoby čítaj rovnako.
      </p>
      <div className="row wrap">
        <span><b lang="ko" className="mini-letter">ㅎ</b> Náš vzor</span>
        <span><b lang="ko" className="mini-letter print-hieut">ㅎ</b> Iné písmo</span>
      </div>
    </details>
  );
}
export function Explain({ symbol }: { symbol: string }) {
  const parts = split(symbol);
  const [index, select] = useState(0),
    i = Math.min(index, parts.length - 1);
  const x = parts[i],
    end = i === 2;
  return (
    <div key={symbol} className="stack reveal">
      <div className="row center">
        {parts.map((a, j) => (
          <button
            key={j}
            className="part"
            aria-pressed={i === j}
            onClick={() => select(j)}
          >
            <b lang="ko">{a}</b>
            {["Začiatok", "Samohláska", "Koniec"][j]}
          </button>
        ))}
      </div>
      <div className="hint">
        <div className="row">
          <strong lang="ko">
            {x} · {nameOf(x)}
          </strong>
          <Sound text={nameOf(x)} description={`písmeno ${x} (${nameOf(x)})`} />
        </div>
        {x === "ㅇ" && !end ? (
          <>
            Na začiatku slabiky sa ㅇ nevyslovuje. Reproduktor prehrá názov
            písmena <span lang="ko">이응</span>.
          </>
        ) : (
          hint(x, end)
        )}
        {x === "ㅎ" && <HieutNote />}
        {!end && rr(x) && (
          <details>
            <summary>Prepis písmena do latinky</summary>
            {x === "ㅇ" ? (
              "Na začiatku slabiky sa ㅇ nevyslovuje, preto ho v prepise vynechávame."
            ) : (
              <>
                Orientačný prepis písmena {x} je „{rr(x)}“. Presný prepis závisí
                aj od okolitých písmen.
              </>
            )}
          </details>
        )}
      </div>
    </div>
  );
}
export function Lab() {
  const { go } = useApp(),
    [s, set] = useState("한"),
    parts = split(s);
  const words = vocab.filter((w) => w.ko.includes(s)).slice(0, 12);
  const found = soundRules.find((a) => a[0] === s);
  return (
    <section className="panel stack">
      <div className="row center">
        <div className="mini" key={s}>
          <Diagram letter={s} run />
        </div>
        <b className="big" lang="ko">
          {s}
        </b>
        <Sound text={s} />
      </div>
      <div className="row center">
        {[L, V, T].map((setOf, j) => (
          <label key={j} className="stack">
            {["Začiatok", "Samohláska", "Koniec"][j]}
            <select
              lang="ko"
              value={parts[j] || "·"}
              onChange={(e) => {
                parts[j] = e.target.value;
                set(assemble(parts[0], parts[1], parts[2]));
              }}
            >
              {[...setOf].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <Explain symbol={s} />
      {found && (
        <p>
          [{found[1]}] · {found[2]}
        </p>
      )}
      <div>
        {words.length
          ? words.map((w) => (
              <button
                key={w.sk}
                className="chip"
                onClick={() => go("Písanie", { target: w.ko })}
              >
                {w.ko} · {w.sk}
              </button>
            ))
          : "Platná slabika. V tomto slovníku zatiaľ nemá príklad."}
      </div>
      <button className="primary" onClick={() => go("Písanie", { target: s })}>
        <PenLine />
        Precvičiť slabiku
      </button>
    </section>
  );
}
export const modes = [
  "Pozorovanie",
  "Vedené obťahovanie",
  "Obťahovanie",
  "Odpisovanie",
  "Spamäti",
  "Diktát",
];
export function Pad({
  target,
  mode = 1,
  advance,
  meaning,
  conceal,
  dictationNext = !advance,
}: {
  target: string;
  mode?: number;
  advance?: (q: number) => void;
  meaning?: string;
  conceal?: (hidden: boolean) => void;
  dictationNext?: boolean;
}) {
  const { p, update, audio, record } = useApp();
  const symbols = [...target].filter((x) => layout(x).length),
    [pos, setPos] = useState(0),
    x = symbols[pos];
  const [m, change] = useState(mode),
    [demo, demonstrate] = useState(
      mode === 1 &&
        !p.calm &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
    [heard, heardClip] = useState(false),
    [reading, announce] = useState(""),
    [paths, set] = useState<Stroke[]>([]),
    [result, show] = useState<ReturnType<typeof grade>>(),
    [run, replay] = useState(0),
    [help, peek] = useState(false),
    [large, enlarge] = useState(false),
    [paper, switchPaper] = useState(false),
    [q, setQ] = useState(3);
  const ref = useRef<HTMLCanvasElement>(null),
    line = useRef<Stroke>([]),
    id = useRef<number | null>(null);
  const symbolClip = x ? nameOf(x) : "";
  const clip = symbols.length === 1 ? symbolClip : target;
  const strokes = layout(x),
    passed = !paper && !!result && result.score >= p.writingThreshold,
    lastMode = audio.includes(clip) ? 5 : 4,
    hasNext = pos + 1 < symbols.length || !!advance || m < lastMode,
    automatic = passed && hasNext,
    hidden =
      m >= 4 &&
      !demo &&
      !help &&
      (!result || (pos + 1 < symbols.length && !paper)),
    waiting = m === 5 && !heard;
  useEffect(() => {
    if (!demo) return;
    const timer = window.setTimeout(
      () => demonstrate(false),
      650 * strokes.length + 350,
    );
    return () => window.clearTimeout(timer);
  }, [demo, strokes.length]);
  const continueWriting = useEffectEvent(() => {
    if (automatic) next(2);
  });
  useEffect(() => {
    conceal?.(m >= 4);
  }, [m, conceal]);
  useEffect(() => {
    if (!passed) return;
    const request = new AbortController();
    const list: string[] = [];
    // At the transition to dictation the prompt itself plays the whole word.
    const promptFollows = m === 4 && dictationNext && audio.includes(clip);
    if (p.readWriting) {
      if (audio.includes(symbolClip) && !(promptFollows && symbolClip === clip))
        list.push(symbolClip);
      if (
        symbols.length > 1 &&
        pos === symbols.length - 1 &&
        audio.includes(clip) &&
        !promptFollows
      )
        list.push(clip);
    }
    let timer: number;
    const pause = new Promise<void>((done) => {
      timer = window.setTimeout(done, 1000);
    });
    const playback = readWriting(list, request.signal, announce);
    Promise.all([pause, playback]).then(() => {
      if (!request.signal.aborted) {
        announce("");
        continueWriting();
      }
    });
    return () => {
      request.abort();
      window.clearTimeout(timer);
    };
  }, [
    passed,
    result,
    audio,
    symbolClip,
    clip,
    m,
    pos,
    symbols.length,
    p.readWriting,
    dictationNext,
  ]);
  function paint(all: Stroke[]) {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    c.setTransform(6, 0, 0, 6, 0, 0);
    c.clearRect(0, 0, 100, 100);
    c.lineJoin = c.lineCap = "round";
    c.lineWidth = p.width;
    c.strokeStyle = p.dark ? "#f8eaca" : "#143a35";
    for (const s of all) {
      c.beginPath();
      for (const [x, y] of s) c.lineTo(x, y);
      c.stroke();
    }
  }
  useEffect(() => paint(paths), [paths, p.width, p.dark, paper, large]);
  function point(e: PointerEvent<HTMLCanvasElement>): Point {
    const box = e.currentTarget.getBoundingClientRect();
    return [
      ((e.clientX - box.left) * 100) / box.width,
      ((e.clientY - box.top) * 100) / box.height,
    ].map((v) => Math.max(0, Math.min(100, v))) as Point;
  }
  function clear() {
    announce("");
    demonstrate(false);
    set([]);
    show(undefined);
    peek(false);
    id.current = null;
    line.current = [];
    replay((n) => n + 1);
  }
  function begin(e: PointerEvent<HTMLCanvasElement>) {
    if (
      !e.isPrimary ||
      e.button !== 0 ||
      m === 0 ||
      waiting ||
      result ||
      id.current !== null ||
      (p.pen && e.pointerType !== "pen")
    )
      return;
    demonstrate(false);
    id.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    line.current = [point(e)];
  }
  function finish(e: PointerEvent<HTMLCanvasElement>) {
    if (e.pointerId !== id.current) return;
    id.current = null;
    if (e.type === "pointerup" && line.current.length > 1) {
      const completed = [...paths, [...line.current, point(e)]];
      set(completed);
      if (completed.length === strokes.length) {
        paint(completed);
        check(completed);
      }
    } else paint(paths);
    line.current = [];
  }
  function check(completed: Stroke[]) {
    const g = grade(completed, x, m > 2, p.writingThreshold);
    show(g);
    if (p.history && ref.current) {
      const c = document.createElement("canvas");
      c.width = c.height = 160;
      c.getContext("2d")!.drawImage(ref.current, 0, 0, 160, 160);
      update({ ink: [c.toDataURL(), ...p.ink].slice(0, 20) });
    }
    if (g.score < p.writingThreshold) {
      record(m === 5 ? 3 : 2, m === 5 ? clip : x, 0);
      setQ(1);
    } else if (!hasNext) {
      record(m === 5 ? 3 : 2, m === 5 ? clip : x, Math.min(q, help ? 1 : 2));
    }
  }
  function next(value: number) {
    const final = Math.min(value, q, help || m < 4 ? 1 : 3);
    if (m !== 5) record(2, x, final);
    else if (pos === symbols.length - 1) record(3, clip, final);
    if (pos < symbols.length - 1) {
      setPos(pos + 1);
      setQ(final);
      clear();
      return;
    }
    if (advance) {
      advance(final);
      return;
    }
    setPos(0);
    setQ(3);
    change(Math.min(m + 1, lastMode));
    clear();
  }
  if (!x) return <p>Vyber písmeno alebo slabiku.</p>;
  const multiple = symbols.length > 1;
  const syllables = symbols.every((s) => split(s).length > 1);
  const memory = m === 4 && !result && !demo;
  const cue =
    memory && syllables
      ? lessons.find((l) => l.focus === target && l.roman)?.roman.split("-")[
          pos
        ]
      : undefined;
  const unit = syllables ? "slabiku" : "znak";
  function toggleHint() {
    demonstrate(false);
    peek(!help);
    setQ(1);
  }
  const caption = L.includes(x)
    ? "Názov písmena"
    : V.includes(x)
      ? "Samohláska"
      : "Slabika";
  const audioHint = m === 4 && !result ? () => setQ(1) : undefined;
  const symbolAudio = audio.includes(symbolClip) ? (
    <Sound text={symbolClip} caption={caption} onListen={audioHint} />
  ) : (
    <small>Pre tento znak zatiaľ nemáme nahrávku.</small>
  );
  return (
    <div className={"stack pad " + (large ? "expanded" : "")}>
      <div className="row between">
        <strong>{modes[demo ? 0 : m]}</strong>
        <button
          className="round"
          aria-label={large ? "Zmenšiť" : "Zväčšiť"}
          onClick={() => enlarge(!large)}
        >
          <Expand />
        </button>
      </div>
      {!advance && (
        <details>
          <summary>Zmeniť režim ručne</summary>
          <select
            aria-label="Spôsob písania"
            value={m}
            onChange={(e) => {
              change(+e.target.value);
              heardClip(false);
              clear();
              setPos(0);
              setQ(3);
            }}
          >
            {modes.map((label, j) => (
              <option
                key={label}
                value={j}
                disabled={j === 5 && !audio.includes(clip)}
              >
                {label}
                {j === 5 && !audio.includes(clip) ? " · bez zvuku" : ""}
              </option>
            ))}
          </select>
        </details>
      )}
      <div className="row center wrap">
        {hidden || memory ? (
          <b>
            {m === 5
              ? "Počúvaj a napíš"
              : meaning ||
                vocab.find((w) => w.ko === target)?.sk ||
                "Napíš znak spamäti"}
          </b>
        ) : (
          <strong
            className={multiple ? "word writing-blocks" : "word"}
            lang="ko"
          >
            {symbols.map((a, j) => (
              <span
                key={j}
                aria-current={j === pos ? "step" : undefined}
                className={j < pos ? "written" : undefined}
              >
                {a}
              </span>
            ))}
          </strong>
        )}
        {m === 5 ? (
          <Sound
            key="dictation"
            text={clip}
            autoPlay
            onListen={() => heardClip(true)}
          />
        ) : symbols.length === 1 ? (
          symbolAudio
        ) : null}
        {multiple && (
          <small>
            {syllables ? "Slabika" : "Znak"} {pos + 1} z {symbols.length}
          </small>
        )}
      </div>
      {m !== 5 && symbols.length > 1 && (
        <div className="row center wrap">
          {symbolAudio}
          {audio.includes(clip) && (
            <Sound
              text={clip}
              caption={target.includes(" ") ? "Celá veta" : "Celé slovo"}
              onListen={audioHint}
            />
          )}
        </div>
      )}
      {(multiple || memory) && (
        <div className="writing-prompt center" aria-live="polite">
          <strong>
            {memory && !help ? (
              cue ? (
                ["a", "i", "o", "u"].includes(cue) ? (
                  `Napíš spamäti slabiku „${cue}“.`
                ) : (
                  `Napíš slabiku s prepisom „${cue}“.`
                )
              ) : (
                `Napíš spamäti ${multiple ? pos + 1 + ". " : ""}${unit}.`
              )
            ) : result && !paper ? (
              <>
                Vzor pre túto {syllables ? "slabiku" : "časť"} ·{" "}
                <span lang="ko">{x}</span>
              </>
            ) : hidden ? (
              `Teraz napíš iba ${pos + 1}. ${unit}.`
            ) : (
              <>
                Teraz napíš iba <span lang="ko">{x}</span>.
              </>
            )}
          </strong>
          {memory && (
            <div className="row center">
              <button
                className="text"
                onClick={toggleHint}
                aria-expanded={help}
              >
                <Lightbulb size={18} />
                {help ? "Skryť" : "Ukázať"} {unit}
              </button>
            </div>
          )}
          {!paper && !memory && (
            <small>
              {pos + 1 < symbols.length
                ? "Využi celé políčko. Pred ďalším znakom sa plocha vyčistí."
                : "Využi celé políčko."}
            </small>
          )}
        </div>
      )}
      {!paper && (
        <div className={"sheet " + (p.grid ? "grid" : "")}>
          {(m < 3 || result || help || demo) && (
            <div className={m === 0 || demo ? "" : "ghost"} key={run}>
              <Diagram
                letter={x}
                run={m === 0 || demo}
                step={m === 1 && !result && !demo ? paths.length : -1}
              />
            </div>
          )}
          <canvas
            ref={ref}
            width="600"
            height="600"
            aria-label="Plocha na písanie"
            onPointerDown={begin}
            onPointerMove={(e) => {
              if (e.pointerId === id.current && line.current.length < 3000) {
                line.current.push(point(e));
                paint([...paths, line.current]);
              }
            }}
            onPointerCancel={finish}
            onLostPointerCapture={finish}
            onPointerUp={finish}
          />
        </div>
      )}
      {m === 0 && !paper ? (
        <div className="row center">
          <button className="soft" onClick={() => replay(run + 1)}>
            <RefreshCw />
            Zopakovať
          </button>
          <button className="primary" onClick={() => change(1)}>
            Skúsiť
          </button>
        </div>
      ) : (
        <>
          {!result && !paper && (
            <>
              <small className="center">
                {p.pen ? "Iba dotykové pero. " : ""}
                {demo
                  ? "Sleduj poradie ťahov. Potom začni písať."
                  : waiting
                    ? "Najprv si prehraj nahrávku tlačidlom s reproduktorom."
                    : memory || (multiple && m >= 3)
                      ? ""
                      : m === 1
                        ? "Začni na červenom bode."
                        : m === 2
                          ? "Obťahuj jemnú predlohu."
                          : m === 3
                            ? "Odpíš zvýraznený znak podľa vzoru hore."
                            : "Napíš, čo počuješ."}
                {((!multiple && !memory) ||
                  m < 3 ||
                  demo ||
                  waiting ||
                  p.pen) && <br />}
                Ťahy {paths.length} / {strokes.length} · Pri zhode od{" "}
                {p.writingThreshold} %{" "}
                {hasNext ? "prejdeš ďalej automaticky." : "je tréning hotový."}
              </small>
              <div className={"row center wrap " + (p.left ? "reverse" : "")}>
                <button
                  className="plain"
                  onClick={() => set(paths.slice(0, -1))}
                >
                  <Undo2 />
                  Späť
                </button>
                <button className="plain" onClick={clear}>
                  <Trash2 />
                  Vymazať
                </button>
                {!memory && (
                  <button
                    className="plain"
                    onClick={() => {
                      if (m < 3) {
                        replay((n) => n + 1);
                        demonstrate(true);
                      } else toggleHint();
                    }}
                  >
                    <Lightbulb />
                    {m < 3
                      ? "Ukázať ťahy"
                      : help
                        ? "Skryť vzor"
                        : "Ukázať vzor"}
                  </button>
                )}
              </div>
            </>
          )}
          {paper && !result && (
            <button
              className="soft"
              disabled={waiting}
              onClick={() =>
                show({ score: 0, tip: "Porovnaj svoj zápis so vzorom." })
              }
            >
              Mám napísané na papieri
            </button>
          )}
          {result && (
            <>
              <div className="hint row" role="status">
                <div className="mini">
                  <Diagram letter={x} />
                </div>
                <div>
                  {!paper && <strong>Zhoda {result.score} % · </strong>}
                  {automatic
                    ? "Výborne, pokračujeme ďalej."
                    : passed
                      ? "Hotovo! Môžeš si to zopakovať."
                      : result.tip}
                  {reading && (
                    <small>
                      Počúvaj <b lang="ko">{reading}</b>
                    </small>
                  )}
                </div>
              </div>
              <div className="row wrap center">
                {(!passed || automatic) && (
                  <button className="soft" onClick={clear}>
                    Skúsiť znova
                  </button>
                )}
                {!passed && !paper && (
                  <button
                    className="soft"
                    onClick={() => {
                      show(undefined);
                      set(paths.slice(0, -1));
                    }}
                  >
                    <Undo2 /> Opraviť posledný ťah
                  </button>
                )}
                {!automatic && (
                  <button
                    className="primary"
                    onClick={() => {
                      if (!passed) return next(paper ? 2 : 1);
                      setPos(0);
                      setQ(3);
                      clear();
                      if (m === 5) heardClip(false);
                    }}
                  >
                    {passed ? "Zopakovať" : "Podľa mňa správne"}
                    <ChevronRight />
                  </button>
                )}
              </div>
            </>
          )}
        </>
      )}
      {result && !passed && !paper && (
        <button
          className="text"
          onClick={() => {
            clear();
            demonstrate(true);
          }}
        >
          Pozrieť správny postup
        </button>
      )}
      <button
        className="text"
        onClick={() => {
          switchPaper(!paper);
          clear();
        }}
      >
        {paper ? "Písať na obrazovke" : "Písať na papieri"}
      </button>
    </div>
  );
}
export function Writing({
  target = "아",
  mode = 1,
}: {
  target?: string;
  mode?: number;
}) {
  const { go, p } = useApp(),
    [s, set] = useState(target),
    [concealed, conceal] = useState(false),
    [round, restart] = useState(0),
    [g, select] = useState(0),
    [value, type] = useState("");
  return (
    <div className="columns">
      <section className="panel stack">
        <div className="row between">
          <h2>Tréning ruky</h2>
          <button className="text" onClick={() => go("Laboratórium")}>
            Poskladať slabiku →
          </button>
        </div>
        <Pad
          key={s + ":" + round}
          target={s}
          mode={round ? 1 : mode}
          conceal={conceal}
        />
      </section>
      <section className="panel stack">
        <h2>Čo si precvičíš?</h2>
        {concealed && (
          <>
            <p>
              Skús písať bez predlohy. Ak si nevieš spomenúť na tvar, klepni na
              žiarovku pri písacej ploche.
            </p>
            <button className="soft" onClick={() => restart(round + 1)}>
              Späť na výber znaku
            </button>
          </>
        )}
        <div
          className="stack"
          style={concealed ? { display: "none" } : undefined}
        >
          <select
            aria-label="Skupina písmen"
            value={g}
            onChange={(e) => select(+e.target.value)}
          >
            {titles.map((t, i) => (
              <option key={t} value={i}>
                {t}
              </option>
            ))}
          </select>
          <div className="letters">
            {[...groups[g]].map((a) => (
              <button
                key={a}
                lang="ko"
                aria-pressed={a === s}
                onClick={() => set(g === 4 ? assemble("ㅇ", "ㅏ", a) : a)}
              >
                {a}
              </button>
            ))}
          </div>
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              if (value) set(value);
            }}
          >
            <input
              placeholder="Vlastné slovo alebo veta"
              aria-label="Vlastný text v hangule"
              value={value}
              maxLength={70}
              onChange={(e) => type(e.target.value.normalize())}
            />
            <button
              className="soft"
              disabled={!/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(value)}
            >
              Písať
            </button>
          </form>
          {p.reviews["2:" + s]?.errors >= 2 && (
            <div className="hint">
              Tento tvar si ešte precvič. Začni v režime Pozorovanie a sleduj
              smer ťahov.
            </div>
          )}
          {split(s[0]).length > 1 ? (
            <Explain symbol={s[0]} />
          ) : (
            <p>{hint(s[0])}</p>
          )}
          {s[0] === "ㅎ" && <HieutNote />}
          <Sound text={s.length === 1 ? nameOf(s) : s} full />
        </div>
      </section>
    </div>
  );
}
