import { Choice, Dialogue, shuffle } from "./Exercises";
import type { Task } from "./Exercises";
import { useState } from "react";
import {
  Check,
  ChevronRight,
  ChevronDown,
  Trophy,
  ArrowRight,
} from "lucide-react";
import { lessons, modules, soundRules, vocab } from "./course";
import type { Lesson } from "./course";
import { L, V, T, assemble, split, nameOf, hint } from "./hangul";
import { Explain, Pad } from "./Writing";
import { Recorder, Sound } from "./Audio";
import { useApp } from "./context";
import { Assessment, skillExams } from "./Assessment";
import { skills } from "./model";
export const steps = [
  "Situácia",
  "Stavba slova",
  "Ťahy",
  "Celé slovo",
  "Rozlišovanie",
  "Rozhovor",
  "Malý test",
  "Hotovo",
];
export function Course() {
  const { p, update, go } = useApp();
  return (
    <div className="stack">
      {modules.map((m, i) => {
        const items = lessons.slice(i * 10, i * 10 + 10);
        return (
          <details
            className="panel"
            key={m}
            open={Math.ceil(p.lesson / 10) === i + 1}
          >
            <summary className="row">
              <span className="number">{String(i + 1).padStart(2, "0")}</span>
              <strong className="grow">
                {m}
                <small>{i ? "Pracovná verzia" : "Pilotný modul"}</small>
              </strong>
              <small>
                {items.length
                  ? items.filter((l) => p.finished.includes(l.id)).length +
                    " / 10"
                  : "Pripravujeme"}
              </small>
              <ChevronDown />
            </summary>
            {!items.length && (
              <p>
                Lekcie {i * 10 + 1} – {i * 10 + 10} nadviažu na pilotný kurz.
              </p>
            )}
            {items.map((l) => (
              <div key={l.id}>
                <button
                  className="list"
                  onClick={() => {
                    update({ lesson: l.id });
                    go("Lekcia");
                  }}
                >
                  <span className="glyph" lang="ko">
                    {l.focus}
                  </span>
                  <span className="grow">
                    <small>Lekcia {l.id}</small>
                    <strong>{l.title}</strong>
                  </span>
                  {p.finished.includes(l.id) ? <Check /> : <ChevronRight />}
                </button>
                {l.id % 5 === 0 && (
                  <button
                    className="soft"
                    onClick={() => go("Skúška", { exam: "check-" + l.id })}
                  >
                    Kontrolný bod {l.id / 5}{" "}
                    <span>
                      {p.scores["check-" + l.id] !== undefined
                        ? p.scores["check-" + l.id] + " %"
                        : ""}
                    </span>
                  </button>
                )}
              </div>
            ))}
            {!!items.length && (
              <button
                className="primary mt"
                onClick={() => go("Skúška", { exam: "module-" + (i + 1) })}
              >
                <Trophy />
                Skúška z modulu {i + 1}
              </button>
            )}
          </details>
        );
      })}
      <section className="panel stack">
        <h2>Samostatné skúšky</h2>
        <button
          className="soft"
          onClick={() => go("Skúška", { exam: "hangul" })}
        >
          Hangul · písmená a slabiky
        </button>
        {skillExams.map(([code, label]) => (
          <button
            key={code}
            className="soft"
            onClick={() => go("Skúška", { exam: code })}
          >
            {label} {p.scores[code] !== undefined ? p.scores[code] + " %" : ""}
          </button>
        ))}
      </section>
    </div>
  );
}
function meaning(l: Lesson, reverse = false, word = l.words[0]): Task {
  const meanings = vocab.filter((w) => w.ko === word.ko).map((w) => w.sk);
  const banned = new Set(
    vocab.filter((v) => meanings.includes(v.sk)).map((w) => w.ko),
  );
  const other = shuffle(
    vocab.filter(
      (w) =>
        w.ko !== word.ko &&
        !meanings.includes(w.sk) &&
        !word.sk.includes(w.sk) &&
        !w.sk.includes(word.sk) &&
        !banned.has(w.ko),
    ),
  );
  const right = reverse ? word.ko : word.sk;
  return {
    s: reverse ? 1 : 0,
    ko: word.ko,
    title: reverse ? "Vyber správny zápis" : "Čo znamená toto slovo?",
    prompt: reverse
      ? word.sk
      : word.ko +
        (meanings.length > 1 && l.id > 9 ? " · " + l.title + " · " + l.a : ""),
    right,
    options:
      l.id === 1 && !reverse && word.ko === "아이"
        ? ["dieťa", "strom", "voda"]
        : [
            ...new Set([right, ...other.map((w) => (reverse ? w.ko : w.sk))]),
          ].slice(0, 4),
    why: word.ko + " znamená „" + word.sk + "“.",
  };
}
const pilotQuestions = [
  "Ktorú slabiku čítaš ako „a“?",
  "V ktorej slabike je krátka čiarka nad vodorovnou čiarou?",
  "Ktorá slabika znie približne ako slovenské „ju“?",
  "Ktorá slabika sa začína na „m“?",
  "Ktorou slabikou sa začína kórejské slovo pre mamu?",
  "Ktorá slabika začína na ㄱ?",
  "Ako sa po kórejsky píše „varená ryža“?",
  "Ako sa po kórejsky píše „voda“?",
  "Ako sa po kórejsky píše „pes“?",
  "Ako sa po kórejsky píše „mlieko“?",
];
function contrast(l: Lesson): Task {
  if (l.id > 10) return meaning(l, true);
  return {
    s: 1,
    ko: l.contrast[0],
    title: "Rozlíš podobné tvary",
    prompt: pilotQuestions[l.id - 1],
    right: l.contrast[0],
    options: l.contrast,
    why: l.explain,
  };
}
export function Sentence() {
  const [word, pick] = useState("커피"),
    particle = split(word.at(-1)!).length === 3 ? "을" : "를",
    s = "저는 " + word + particle + " 마셔요.";
  const [index, focus] = useState(3);
  return (
    <div className="stack">
      <h2>Koho alebo čo?</h2>
      <div className="row wrap">
        {["커피", "물", "우유", "차"].map((w) => (
          <button
            className="chip"
            aria-pressed={word === w}
            key={w}
            onClick={() => {
              pick(w);
              focus(3);
            }}
          >
            {w}
          </button>
        ))}
      </div>
      <div className="row wrap">
        {["저", "는", word, particle, "마셔요."].map((w, i) => (
          <button
            key={i}
            className="part"
            aria-pressed={index === i}
            onClick={() => focus(i)}
            lang="ko"
          >
            {w}
          </button>
        ))}
        <Sound text={s} />
      </div>
      <p className="hint">
        {
          [
            "Ja, zdvorilo.",
            "Častica označujúca tému.",
            vocab.find((w) => w.ko === word)?.sk,
            particle === "을"
              ? "Po koncovej spoluhláske ㄹ použijeme 을."
              : "Slovo sa končí samohláskou, preto použijeme 를.",
            "Pijem. Sloveso 마시다 je tu na konci vety.",
          ][index]
        }
      </p>
    </div>
  );
}
function Discover({ l }: { l: Lesson }) {
  const { go } = useApp();
  const [pos, select] = useState(0),
    parts = [...l.focus.replaceAll(" ", "")];
  const known = lessons
    .slice(0, l.id)
    .map((a) => a.letters)
    .join("");
  return (
    <>
      <div className="row word-heading">
        <h2>
          Preskúmaj slovo <span lang="ko">{l.focus}</span> · {l.words[0].sk}
        </h2>
        <Sound text={l.focus} description={`celé slovo ${l.focus}`} />
      </div>
      {l.id === 1 && (
        <p>
          Jeden štvorcový blok je jedna slabika. Klepni na <b lang="ko">아</b>{" "}
          alebo <b lang="ko">이</b> a všimni si, ako sa mení pravá časť.
        </p>
      )}
      <div className="row center wrap syllable-picker">
        <div
          className="row center wrap"
          role="group"
          aria-label="Slabiky slova"
        >
          {parts.map((s, i) => (
            <button
              key={i}
              className="part"
              aria-pressed={pos === i}
              onClick={() => select(i)}
            >
              <b lang="ko">{s}</b>
              {l.id <= 2 && l.roman.split("-")[i]}
            </button>
          ))}
        </div>
        <Sound text={parts[pos]} description={`slabiku ${parts[pos]}`} full />
      </div>
      <p>{l.why}</p>
      <Explain symbol={parts[pos]} key={pos} />
      {l.id === 2 && (
        <div className="hint">
          <strong>Porovnaj „o“ a „u“</strong>
          {["오", "우"].map((s, i) => (
            <div className="row wrap" key={s}>
              <b lang="ko">ㅇ + {split(s)[1]} → {s}</b>
              <span>{i === 0 ? "„o“ · ťah hore" : "„u“ · ťah dole"}</span>
              <Sound text={s} description={`porovnanie slabiky ${s}`} />
            </div>
          ))}
          <p>V slove 오이 počuješ „o“. Slabiku 우 si precvičíš aj v ďalšej lekcii v slove 우유 (mlieko).</p>
        </div>
      )}
      {l.id >= 31 &&
        l.id <= 50 &&
        soundRules
          .filter((r) => l.why.includes(r[0]) || r[0] === l.focus)
          .map(([k, a, h]) => (
            <div key={k} className="hint">
              <b lang="ko">
                {k} → [{a}]
              </b>{" "}
              {h}
            </div>
          ))}
      {l.roman && (
        <details>
          <summary>Prepis celého slova do latinky</summary>
          <p>
            <b>{l.roman}</b>{" "}
            {l.roman.includes("-") && " · Spojovník oddeľuje slabiky."}
          </p>
          <small>
            Prepis ti pomôže pri čítaní. Niektoré písmená sa čítajú inak ako v
            slovenčine.
          </small>
        </details>
      )}
      {l.id === 1 ? (
        <div className="hint">
          <strong>V tejto lekcii sa naučíš tri nové písmená</strong>
          <p>
            V slove <b lang="ko">아이</b> sú tri rôzne písmená – ㅇ, ㅏ a ㅣ.
            Písmeno ㅇ napíšeš dvakrát, raz v každej slabike.
          </p>
          <div lang="ko">
            ㅇ + ㅏ → 아 <span lang="sk">(„a“)</span>
          </div>
          <div lang="ko">
            ㅇ + ㅣ → 이 <span lang="sk">(„i“)</span>
          </div>
        </div>
      ) : (
        <div>
          <small>{l.id <= 9 ? "Písmená v slove" : "Písmená vo vete"}</small>
          <div className="row wrap">
            {[
              ...new Set(
                [...(l.id <= 9 ? l.focus : l.a)]
                  .flatMap(split)
                  .filter((x) => (L + T + V).includes(x)),
              ),
            ].map((a) => (
              <span className="tag" key={a}>
                {a} ·{" "}
                {l.letters.includes(a)
                  ? "učíš sa teraz"
                  : known.includes(a)
                    ? "z predošlých lekcií"
                    : "len na ukážku"}
              </span>
            ))}
          </div>
        </div>
      )}
      {l.id === 8 && (
        <>
          <div className="row center">
            {["마", "모", "무", "물"].map((v) => (
              <button
                key={v}
                className="part"
                onClick={() => go("Písanie", { target: v })}
              >
                {v}
              </button>
            ))}
          </div>
          <p>
            V každom bloku je rovnaké ㅁ. Pri zvislej samohláske stojí vľavo,
            pri vodorovnej hore. Porovnaj 물 → 물을 [무를] → 물이 [무리].
          </p>
          <details>
            <summary>Rozšírenie · Ako sa používa 물 vo vete?</summary>
            <Sentence />
          </details>
        </>
      )}
    </>
  );
}
function Path({ l, onEnd }: { l: Lesson; onEnd: () => void }) {
  const { p, update } = useApp();
  const at = p.paths[l.id] || 0;
  const mode = p.writingModes[l.id] === 2 ? 2 : 1;
  const set = (n: number, nextMode: number) => {
    update({
      paths: { ...p.paths, [l.id]: n },
      writingModes: { ...p.writingModes, [l.id]: nextMode },
    });
    scrollTo(0, 0);
  };
  return (
    <>
      <h2>
        Napíš {l.path[at]} · {at + 1} z {l.path.length}
      </h2>
      {l.id === 1 && (
        <p>
          {
            (
              {
                ㅇ: "Písmeno ㅇ napíš ako krúžok. Na začiatku slabiky sa nevyslovuje. Po klepnutí na reproduktor počuješ názov písmena 이응.",
                ㅏ: "Samohláska ㅏ znie ako „a“. V slabike 아 stojí napravo od krúžku.",
                ㅣ: "Samohláska ㅣ znie ako „i“. V slabike 이 stojí napravo od krúžku.",
                아: "ㅇ + ㅏ → 아 („a“). Je to prvá slabika slova 아이.",
                이: "ㅇ + ㅣ → 이 („i“). Je to druhá slabika slova 아이.",
              } as Record<string, string>
            )[l.path[at]]
          }
        </p>
      )}
      {l.id === 2 && (
        <p>{({
          ㅗ: "Napíš samohlásku ㅗ („o“). Začni krátkym zvislým ťahom a pod ním potiahni čiaru zľava doprava.",
          오: "ㅇ + ㅗ → 오 („o“). Napíš krúžok a pod neho ㅗ. Takto sa začína slovo 오이.",
          ㅜ: "Teraz na porovnanie napíš ㅜ („u“). Začni vodorovnou čiarou a z jej stredu veď krátky ťah nadol.",
          우: "ㅇ + ㅜ → 우 („u“). Pod krúžok napíš ㅜ. Túto slabiku trénuješ len na porovnanie s 오 („o“).",
          이: "Vráť sa k slovu 오이 („o-i“). Napíš druhú slabiku 이 („i“), ktorú poznáš z prvej lekcie.",
        } as Record<string, string>)[l.path[at]]}</p>
      )}
      <Pad
        key={at + "-" + mode}
        target={l.path[at]}
        mode={mode}
        advance={() => {
          if (mode === 1) set(at, 2);
          else if (at === l.path.length - 1) {
            set(0, 3);
            onEnd();
          } else set(at + 1, 1);
        }}
      />
    </>
  );
}
function WriteWord({ l, onEnd }: { l: Lesson; onEnd: () => void }) {
  const { p, update, record, audio } = useApp();
  const saved = p.writingModes[l.id];
  const listen = audio.includes(l.focus);
  const mode = saved === 5 && listen ? 5 : saved >= 4 ? 4 : 3;
  return (
    <>
      <h2>
        {[...l.focus].filter((c) => split(c).length > 1).length > 1
          ? "Píš po jednej slabike"
          : "Napíš slovo"}
      </h2>
      <Pad
        key={mode}
        target={l.focus}
        mode={mode}
        dictationNext={mode === 4 && listen}
        meaning={l.words[0].sk}
        advance={(q) => {
          if (mode === 4 && l.focus.length > 1) record(2, l.focus, q);
          const end = mode === 5 || (mode === 4 && !listen);
          update({
            writingModes: { ...p.writingModes, [l.id]: end ? 1 : mode + 1 },
          });
          if (end) onEnd();
          else scrollTo(0, 0);
        }}
      />
      {!listen && (
        <small>Diktát vynecháme, kým nebude dostupná nahrávka slova.</small>
      )}
    </>
  );
}
function Words({ l }: { l: Lesson }) {
  const { go } = useApp();
  const words = [...l.a].filter((x) => split(x).length > 1);
  const [at, set] = useState(-1);
  return (
    <details>
      <summary>Rozložiť vetu na slabiky</summary>
      <div className="stack">
        <div className="row wrap">
          {words.map((s, i) => (
            <button
              key={i}
              className="part"
              aria-pressed={i === at}
              onClick={() => set(i)}
              lang="ko"
            >
              {s}
            </button>
          ))}
        </div>
        {at >= 0 && (
          <>
            <Explain symbol={words[at]} />
            <Sound text={words[at]} full />
            <button
              className="soft"
              onClick={() => go("Písanie", { target: words[at] })}
            >
              Napísať slabiku {words[at]}
            </button>
          </>
        )}
      </div>
    </details>
  );
}
export function Study() {
  const { p, update, go, record } = useApp(),
    l = lessons[p.lesson - 1],
    step = p.steps[l.id] ?? 0;
  function jump(n: number) {
    update({
      steps: { ...p.steps, [l.id]: n },
      ...(n === 7 && !p.finished.includes(l.id)
        ? { finished: [...p.finished, l.id] }
        : {}),
    });
    scrollTo(0, 0);
  }
  const next = () => jump(step + 1);
  const answer = (t: Task, ok: boolean) => {
    record(t.s, t.ko, ok ? 2 : 0);
    if (ok) next();
    else jump(step === 6 ? 5 : 1);
  };
  return (
    <section className="panel stack study">
      <div className="row between">
        <small>
          Lekcia {l.id} ·{" "}
          {l.id <= 9 && step === 5 ? "Slovo vo vete" : steps[step]}
        </small>
        <small>{step} / 7</small>
      </div>
      <progress max="7" value={step} />
      <div className="stack reveal" key={step}>
        {step === 0 && (
          <>
            {l.id > 10 && (
              <small>
                Rozšírený kurz · pracovná verzia pred jazykovou kontrolou
              </small>
            )}
            <h2>{l.title}</h2>
            {l.id <= 9 ? (
              <>
                <p>
                  {l.id === 1
                    ? "Predstav si fotku dieťaťa. Ako povieš „dieťa“ po kórejsky?"
                    : "Dnes sa naučíš prečítať a napísať jedno slovo."}
                </p>
                <div className="center stack example">
                  <b className="big" lang="ko">
                    {l.focus}
                  </b>
                  <strong>{l.words[0].sk}</strong>
                  <Sound text={l.focus} full />
                </div>
                {l.id === 1 ? (
                  <p>
                    <b lang="ko">아</b> čítaj „a“, <b lang="ko">이</b> čítaj
                    „i“. Vyslov ich za sebou ako dve slabiky. Až spolu tvoria
                    slovo <b lang="ko">아이</b> – dieťa.
                  </p>
                ) : l.id === 2 ? (
                  <p>Slovo <b lang="ko">오이</b> čítaj po slabikách „o-i“. Prvá slabika je 오 („o“), druhá je 이 („i“). Podobnú slabiku 우 („u“) si ukážeme na porovnanie.</p>
                ) : (
                  <p>
                    Najprv si všimni, ako je slovo poskladané. Neskôr ho uvidíš
                    v krátkom rozhovore s prekladom.
                  </p>
                )}
                {l.id > 1 && (
                  <details>
                    <summary>Ďalšie slová na ukážku</summary>
                    {l.words.slice(1).map((w) => (
                      <div className="row" key={w.ko}>
                        <strong className="glyph" lang="ko">
                          {w.ko}
                        </strong>
                        <span className="grow">{w.sk}</span>
                        <Sound text={w.ko} />
                      </div>
                    ))}
                  </details>
                )}
              </>
            ) : (
              <>
                <div className="center stack example">
                  <b className="big" lang="ko">
                    {l.a}
                  </b>
                  <strong>{l.as}</strong>
                  <Sound text={l.a} full />
                </div>
                <p>{l.note}</p>
                <small>
                  {l.id > 10
                    ? "Slovník k téme · na precvičenie si vyber pár slov"
                    : "Slová na objavenie"}
                </small>
                <Words l={l} />
                {l.words.map((w) => (
                  <div className="row" key={w.ko}>
                    <strong className="glyph" lang="ko">
                      {w.ko}
                    </strong>
                    <span className="grow">{w.sk}</span>
                    <Sound text={w.ko} />
                  </div>
                ))}
              </>
            )}
          </>
        )}
        {step === 1 && <Discover l={l} />}
        {step < 2 && (
          <button className="primary" onClick={next}>
            {step ? "Prejsť na písanie" : "Rozobrať slovo"}
            <ArrowRight />
          </button>
        )}
        {step === 2 && <Path l={l} onEnd={next} />}
        {step === 3 && <WriteWord l={l} onEnd={next} />}
        {step === 4 && (
          <Choice task={contrast(l)} done={(ok) => answer(contrast(l), ok)} />
        )}
        {step === 5 && (
          <Dialogue
            l={l}
            done={(q) => {
              if (l.id <= 9) record(1, l.focus, q);
              else record(4, l.a, q);
              next();
            }}
          />
        )}
        {step === 6 && (
          <Choice task={meaning(l)} done={(ok) => answer(meaning(l), ok)} />
        )}
        {step === 7 && (
          <>
            <Trophy size={50} />
            <h2>Lekcia je hotová!</h2>
            <p>
              {l.focus} znamená „{l.words[0].sk}“. K slovu sa vrátime pri
              opakovaní.
            </p>
            {[10, 64].includes(l.id) && (
              <button
                className="soft"
                onClick={() => go("Rozhovor", { target: "cafe" })}
              >
                Zahrať si celý rozhovor v kaviarni
              </button>
            )}
            {l.id % 5 === 0 && (
              <button
                className="primary"
                onClick={() => go("Skúška", { exam: "check-" + l.id })}
              >
                Kontrolný bod
              </button>
            )}
            {l.id < lessons.length ? (
              <button
                className="primary"
                onClick={() => {
                  update({ lesson: l.id + 1 });
                  scrollTo(0, 0);
                }}
              >
                {l.id === 10 ? "Preskúmať pracovný kurz" : "Ďalšia lekcia"}
              </button>
            ) : (
              <button className="primary" onClick={() => go("Kurz")}>
                Späť na kurz
              </button>
            )}
            <button className="soft" onClick={() => jump(0)}>
              Prejsť lekciu znovu
            </button>
          </>
        )}
        {step > 0 && step < 7 && (
          <button className="text" onClick={() => jump(step - 1)}>
            ← Predchádzajúci krok
          </button>
        )}
      </div>
    </section>
  );
}
function makeExam(code: string): Task[] {
  if (code === "hangul")
    return shuffle(
      [...(L + V)].map((x) => ({
        s: 1,
        ko: x,
        title: "Vyber písmeno",
        prompt: nameOf(x),
        right: x,
        options: [
          x,
          ...shuffle([...(V.includes(x) ? V : L)].filter((a) => a !== x)).slice(
            0,
            3,
          ),
        ],
        why: hint(x),
      })),
    ).concat(
      shuffle(["귤", "달", "빛", "왕", "봄", "꽃", "숲", "읽", "곰", "책"]).map(
        (x) => ({
          s: 1,
          ko: x,
          title: "Poskladaj slabiku",
          prompt: split(x).join(" + "),
          right: x,
          options: [
            x,
            ...[1, 2, 3].map((n) =>
              assemble(
                split(x)[0],
                V[(V.indexOf(split(x)[1]) + n) % 21],
                split(x)[2],
              ),
            ),
          ],
          why: "Čítaj začiatok, samohlásku a koniec.",
        }),
      ),
    );
  const [kind, count] = code.split("-"),
    end = kind === "module" ? +count * 10 : +count;
  return shuffle(
    lessons
      .slice(end - (kind === "module" ? 10 : 5), end)
      .flatMap((l) => [meaning(l), contrast(l)]),
  );
}
export function Exam({ code }: { code: string }) {
  if (skillExams.some((a) => a[0] === code)) return <Assessment code={code} />;
  return <Written code={code} />;
}
function Written({ code }: { code: string }) {
  const { p, update, record, go } = useApp(),
    [items] = useState(() => makeExam(code)),
    [i, next] = useState(0),
    [points, set] = useState(0);
  const t = items[i];
  return (
    <div className="panel stack">
      {t ? (
        <>
          <small>
            Otázka {i + 1} z {items.length}
          </small>
          <progress max={items.length} value={i} />
          <Choice
            key={i}
            task={t}
            done={(ok) => {
              record(t.s, t.ko, ok ? 2 : 0);
              set(points + Number(ok));
              next(i + 1);
              if (i + 1 === items.length)
                update({
                  scores: {
                    ...p.scores,
                    [code]: Math.round(
                      ((points + Number(ok)) * 100) / items.length,
                    ),
                  },
                });
            }}
          />
        </>
      ) : (
        <>
          <h2>Výsledok · {p.scores[code]} %</h2>
          <p>
            Správne odpovede {points} z {items.length}. Skúška overuje
            rozpoznávanie a čítanie. Rukopis aj počúvanie trénuj osobitne.
          </p>
          <button className="primary" onClick={() => go("Kurz")}>
            Späť na kurz
          </button>
        </>
      )}
    </div>
  );
}
export function Review({
  queue,
  listen = false,
}: {
  queue: string[];
  listen?: boolean;
}) {
  const { go, record, p } = useApp(),
    [items] = useState(() => (listen ? shuffle(queue) : queue)),
    [i, set] = useState(0),
    [open, peek] = useState(false);
  if (!items[i])
    return (
      <section className="panel stack">
        <h2>
          {i
            ? "Tréning je hotový"
            : listen
              ? "Chýba zvukový balík"
              : "Na dnes máš zopakované"}
        </h2>
        <p>
          {listen && !i
            ? "Pridaj nahrávky v nastaveniach."
            : "Pri učení nových slov pripravím termíny ďalšieho opakovania."}
        </p>
        {!i && !listen && (
          <button
            className="soft"
            onClick={() => go("Opakovanie", { target: "bonus" })}
          >
            Dobrovoľný tréning slov
          </button>
        )}
        <button
          className="primary"
          onClick={() => go(listen && !i ? "Nastavenia" : "Kurz")}
        >
          {listen && !i ? "Zvukové balíky" : "Prejsť na kurz"}
        </button>
      </section>
    );
  const [s, ko] = items[i].split(":"),
    skill = +s;
  const l = lessons.find((x) => x.a === ko || x.q === ko || x.alt === ko);
  const gloss = [
    ...new Set(vocab.filter((v) => v.ko === ko).map((v) => v.sk)),
  ].join(" / ");
  const firstSyllable =
    ko === "아"
      ? "Prvá slabika slova „dieťa“ (a)"
      : ko === "이"
        ? "Druhá slabika slova „dieťa“ (i)"
        : "";
  const sk =
    ((skill === 1 || skill === 2) && firstSyllable) ||
    gloss ||
    (l?.q === ko ? l.qs : l?.alt === ko ? l.altSk : l?.as) ||
    (split(ko).length === 1 ? nameOf(ko) : split(ko).join(" + "));
  const done = (q: number) => {
    if (skill !== 2 || ko.length > 1) record(skill, ko, q);
    peek(false);
    set(i + 1);
    scrollTo(0, 0);
  };
  const rule = soundRules.find((a) => a[0] === ko);
  const twin: Record<string, string> = {
    ㅏ: "ㅓ",
    ㅓ: "ㅏ",
    ㅜ: "ㅗ",
    ㅗ: "ㅜ",
    ㅑ: "ㅕ",
    ㅕ: "ㅑ",
    ㅛ: "ㅠ",
    ㅠ: "ㅛ",
  };
  const compare = p.reviews[items[i]]?.errors >= 2 && twin[ko];
  const label = skill === 5 ? rule?.slice(1).join(" · ") : sk;
  return (
    <section key={i} className="stack panel">
      <small>
        {skills[skill]} · {i + 1} z {items.length}
      </small>
      {compare && (
        <div className="hint">
          Porovnaj {ko} a {compare}. {hint(ko)}
        </div>
      )}
      {skill === 2 ? (
        <Pad target={ko} meaning={sk} advance={done} mode={4} />
      ) : skill === 4 && l ? (
        <Dialogue l={l} done={done} />
      ) : (
        <>
          <h2>
            {
              [
                "Povedz význam",
                "Ako to napíšeš?",
                "",
                "Čo počuješ?",
                "Prelož vetu",
                "Ako to vyslovíš?",
              ][skill]
            }
          </h2>
          {skill === 3 ? (
            <Sound text={ko} full />
          ) : (
            <strong className="word">{[0, 5].includes(skill) ? ko : sk}</strong>
          )}
          {!open ? (
            <button className="primary" onClick={() => peek(true)}>
              Ukázať odpoveď
            </button>
          ) : (
            <>
              <div className="hint">
                {ko} ·{" "}
                {ko === "안녕하세요, 소리예요. 오늘 기분은 어때요?"
                  ? "Ahoj, tu je Sori. Ako sa dnes máš?"
                  : label}
                <Sound text={ko} />
              </div>
              <div className="answers">
                {["Nevedel som", "S pomocou", "Správne", "Bez problémov"].map(
                  (v, n) => (
                    <button key={v} onClick={() => done(n)}>
                      {v}
                    </button>
                  ),
                )}
              </div>
            </>
          )}
          {listen && <Recorder />}
        </>
      )}
    </section>
  );
}
