import { useState } from "react";
import { Check, ArrowRight } from "lucide-react";
import { Recorder, Sound } from "./Audio";
import type { Lesson } from "./course";
import { split } from "./hangul";
import { useApp } from "./context";
export const shuffle = <T,>(input: T[]) => {
  const out = [...input];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
export type Task = {
  s: number;
  ko: string;
  title: string;
  prompt: string;
  right: string;
  options: string[];
  why: string;
};
export function Choice({
  task: t,
  done,
}: {
  task: Task;
  done: (right: boolean) => void;
}) {
  const [choices] = useState(() => shuffle(t.options)),
    [selected, pick] = useState("");
  const ok = selected === t.right;
  return (
    <div className="stack">
      <h2>{t.title}</h2>
      <strong
        className={/^[가-힣ㄱ-ㅎㅏ-ㅣ]+$/.test(t.prompt) ? "big center" : ""}
      >
        {t.prompt}
      </strong>
      <div className="answers">
        {choices.map((a) => (
          <button
            key={a}
            disabled={!!selected}
            className={
              selected && a === t.right
                ? "correct"
                : selected === a
                  ? "wrong"
                  : ""
            }
            onClick={() => pick(a)}
          >
            {a}
            {selected && a === t.right && <Check />}
          </button>
        ))}
      </div>
      {selected && (
        <>
          <div role="status" className="hint">
            <b>{ok ? "Správne!" : "Správna odpoveď je " + t.right + "."}</b>{" "}
            {t.why}
          </div>
          <button className="primary" onClick={() => done(ok)}>
            Pokračovať
            <ArrowRight />
          </button>
        </>
      )}
    </div>
  );
}
type ConversationProps = {
  l: Lesson;
  done: (q: number) => void;
  independent?: boolean;
};

// Early lessons assess the focus word. The surrounding dialogue is a model only.
function GuidedReply({ l, done }: ConversationProps) {
  const { audio } = useApp();
  const word = l.focus;
  const letters = word.length === 1;
  const parts = letters ? split(word) : [...word];
  const [tiles] = useState(() => shuffle([...new Set(parts)]));
  const [at, move] = useState(0);
  const [assisted, help] = useState(false);
  const [hint, showHint] = useState(false);
  const complete = at === parts.length;
  const unit = letters ? "písmeno" : "slabiku";
  const [before, after] = l.a.split(word);
  function choose(piece: string) {
    if (piece !== parts[at]) {
      help(true);
      showHint(true);
      return;
    }
    showHint(false);
    move(at + 1);
  }
  return (
    <div className="stack">
      <h2>{complete ? "Ako znie celá odpoveď?" : "Poskladaj známe slovo"}</h2>
      <div className="bubble">
        <b lang="ko">{l.q}</b> {audio.includes(l.q) && <Sound text={l.q} />}
        <p>{l.qs}</p>
      </div>
      {!complete ? (
        <>
          <p>
            Poskladaj slovo s významom <strong>„{l.words[0].sk}“</strong>. Vyber
            postupne{" "}
            {letters
              ? "písmená v poradí, v akom ich píšeš"
              : "slabiky v poradí, v akom ich vyslovuješ"}
            .
          </p>
          {l.id === 1 && (
            <p>
              Vyslov „a“ a potom „i“. Tieto dve slabiky spolu znamenajú „dieťa“.
            </p>
          )}
          {tiles.length < parts.length && (
            <small>Rovnaké tlačidlo môžeš použiť viackrát.</small>
          )}
          <div className="writing-blocks word" aria-live="polite">
            {parts.map((part, i) => (
              <span
                key={i}
                lang="ko"
                className={i < at ? "written" : undefined}
                aria-current={i === at ? "step" : undefined}
              >
                {i < at ? part : "·"}
              </span>
            ))}
          </div>
          <strong className="center">
            Vyber {at + 1}. {unit}.
          </strong>
          <div className="row center wrap">
            {tiles.map((piece) => (
              <button
                key={piece}
                className="part"
                onClick={() => choose(piece)}
              >
                <b lang="ko">{piece}</b>
                {l.id === 1 && (piece === "아" ? "a" : "i")}
              </button>
            ))}
          </div>
          {hint ? (
            <div className="hint" role="status">
              {l.id === 1
                ? "Najprv vyslov „a“, potom „i“. "
                : "Pozri sa na poradie. "}
              {parts.join(" + ")} → {word}. Teraz vyber{" "}
              <b lang="ko">{parts[at]}</b>.
            </div>
          ) : (
            <button
              className="text"
              onClick={() => {
                help(true);
                showHint(true);
              }}
            >
              Pripomenúť poradie
            </button>
          )}
          {audio.includes(word) && (
            <div className="row center">
              <Sound
                text={word}
                caption="Celé slovo"
                onListen={() => help(true)}
              />
            </div>
          )}
        </>
      ) : (
        <>
          <div className="hint" role="status">
            <strong lang="ko">
              {parts.join(" + ")} → {word}
            </strong>{" "}
            · {l.words[0].sk}
            {audio.includes(word) && <Sound text={word} autoPlay />}
          </div>
          <small>
            Celá veta je len ukážka. Zatiaľ ju nemusíš vedieť povedať ani
            napísať.
          </small>
          <div className="bubble mine">
            <b lang="ko">
              {before}
              <u>{word}</u>
              {after}
            </b>{" "}
            {audio.includes(l.a) && <Sound text={l.a} />}
            <p>{l.as}</p>
          </div>
          <p>{l.note}</p>
          <button className="primary" onClick={() => done(assisted ? 1 : 2)}>
            Pokračovať <ArrowRight />
          </button>
        </>
      )}
    </div>
  );
}
export function Dialogue(props: ConversationProps) {
  if (props.l.id <= 9 && !props.independent)
    return <GuidedReply key={props.l.id} {...props} />;
  return <Conversation key={props.l.id} {...props} />;
}
function Conversation({ l, done, independent = false }: ConversationProps) {
  const { audio, p } = useApp();
  const mastery = p.reviews["4:" + l.a]?.step ?? 0;
  const [stage, setStage] = useState<"example" | "choose" | "write" | "speak">(
      independent || (l.id > 40 && mastery >= 2)
        ? "write"
        : mastery === 0
          ? "example"
          : "choose",
    ),
    [choice, pick] = useState(""),
    [input, type] = useState(""),
    [compared, compare] = useState(false),
    [heard, listen] = useState(false),
    [translated, translate] = useState(false),
    [attempt, wrong] = useState(false);
  const drinks = l.id === 10;
  const variants = drinks
    ? l.words.map((w) => w.ko + " 주세요.")
    : [l.a, l.alt];
  const accept = (s: string) => s.normalize().replace(/[.?!, ]/g, "");
  const [options] = useState(() =>
    shuffle(
      drinks
        ? variants
        : [
            ...variants,
            [
              "포장해 주세요.",
              "안녕히 주무세요.",
              "무슨 요일이에요?",
              "이게 얼마예요?",
            ][l.id % 4],
          ],
    ),
  );
  const match = (s: string) =>
    variants.find((a) => accept(a) === accept(s)) ||
    (drinks &&
      variants.find(
        (a) =>
          accept(
            a.replace(
              " ",
              (split(a.split(" ")[0].at(-1)!).length === 3 ? "을" : "를") + " ",
            ),
          ) === accept(s),
      ));
  const valid = match(choice);
  const line = valid || l.a;
  const spoken = stage === "speak";
  const example = stage === "example";
  const hasAudio = audio.includes(l.q);
  const reveal = example || compared || translated;
  const headings = {
    example: "Pozri si krátky rozhovor",
    choose: "Vyber vhodnú odpoveď",
    write: "Odpovedz po kórejsky",
    speak: hasAudio
      ? "Vypočuj si otázku a odpovedz nahlas"
      : "Prečítaj si otázku a odpovedz nahlas",
  };
  const assist = () => {
    translate(true);
    wrong(true);
  };
  const advance = () => {
    if (independent) return done(attempt ? 1 : 2);
    setStage(example ? "choose" : "speak");
    translate(false);
    window.scrollTo(0, 0);
  };
  return (
    <div className="stack">
      <h2 aria-live="polite">{headings[stage]}</h2>
      <div className="bubble">
        {(!spoken || !hasAudio || reveal) && <b lang="ko">{l.q}</b>}
        {hasAudio && (
          <Sound
            key={stage}
            text={l.q}
            autoPlay={spoken}
            onListen={() => listen(true)}
          />
        )}
        {spoken && hasAudio && !heard && !reveal && (
          <small>Ak otázku nepočuješ, klepni na reproduktor.</small>
        )}
        {(reveal || (drinks && !spoken)) && <p>{l.qs}</p>}
      </div>
      {example && (
        <>
          <div className="bubble mine">
            <b lang="ko">{l.a}</b> {audio.includes(l.a) && <Sound text={l.a} />}
            <p>{l.as}</p>
          </div>
          <button className="primary" onClick={advance}>
            {drinks ? "Skúsiť si objednať" : "Skúsiť bez prekladu"}{" "}
            <ArrowRight />
          </button>
        </>
      )}
      {stage === "choose" && !valid && (
        <>
          <small>
            {drinks
              ? "Vyber si nápoj. 주세요 znamená „dajte mi, prosím“."
              : "Hodí sa viac odpovedí. Stačí vybrať jednu."}
          </small>
          <div className="answers">
            {options.map((a) => (
              <button
                key={a}
                lang="ko"
                className={choice === a ? "wrong" : ""}
                onClick={() => {
                  if (!variants.includes(a)) wrong(true);
                  pick(a);
                }}
              >
                <span>
                  {a}
                  {drinks && (
                    <small lang="sk">
                      {l.words.find((w) => a.startsWith(w.ko + " "))?.sk}
                    </small>
                  )}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
      {stage === "write" && !valid && (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            pick(input);
            if (!match(input)) wrong(true);
          }}
        >
          <p>Skús vyjadriť „{l.as}“</p>
          <input
            aria-label="Odpoveď"
            value={input}
            onChange={(e) => type(e.target.value)}
            placeholder="Napíš po kórejsky"
          />
          <button className="soft" disabled={!input.trim()}>
            Overiť odpoveď
          </button>
          {!independent && (
            <button
              type="button"
              className="text"
              onClick={() => {
                wrong(true);
                pick("");
                setStage("choose");
              }}
            >
              Potrebujem pomoc s odpoveďou
            </button>
          )}
        </form>
      )}
      {spoken && (
        <>
          <details>
            <summary>Nahrať si odpoveď na porovnanie (nepovinné)</summary>
            <Recorder />
          </details>
          {!compared && (
            <button className="primary" onClick={() => compare(true)}>
              Porovnať so vzorom
            </button>
          )}
        </>
      )}
      {!independent && !reveal && (!drinks || spoken) && (!valid || spoken) && (
        <button className="text" onClick={assist}>
          {spoken && hasAudio
            ? "Ukázať otázku aj preklad"
            : "Ukázať preklad otázky"}
        </button>
      )}
      {choice &&
        (!spoken || compared) &&
        (!valid ? (
          <p className="hint" role="status">
            Túto odpoveď neviem potvrdiť. Skús napríklad <b lang="ko">{l.a}</b>
          </p>
        ) : (
          <>
            <div className="bubble mine" lang="ko">
              {line}{" "}
              {audio.includes(line) && (
                <Sound text={line} autoPlay={compared} />
              )}
              <small lang="sk">
                {drinks
                  ? "Prosím si " +
                    (
                      {
                        우유: "mlieko",
                        커피: "kávu",
                        물: "vodu",
                        차: "čaj",
                      } as Record<string, string>
                    )[line.split(" ")[0]] +
                    "."
                  : line === l.a
                    ? l.as
                    : l.altSk}
              </small>
            </div>
            {!spoken && drinks && (
              <div className="bubble">
                <span lang="ko">네, {line.split(" ")[0]} 여기 있어요.</span>
                <small>Nech sa páči, tu máte objednaný nápoj.</small>
              </div>
            )}
            {spoken ? (
              <>
                <p>
                  Podarilo sa ti vyjadriť rovnakú myšlienku? Stačí, ak sa
                  zhoduje význam.
                </p>
                <div className="row wrap">
                  <button onClick={() => done(0)}>
                    Ešte to potrebujem precvičiť
                  </button>
                  <button
                    className="primary"
                    onClick={() =>
                      done(attempt || (hasAudio && !heard) ? 1 : 2)
                    }
                  >
                    Zvládol som to
                  </button>
                </div>
              </>
            ) : (
              <button className="primary" onClick={advance}>
                {independent ? "Pokračovať" : "Skúsiť nahlas"}
              </button>
            )}
          </>
        ))}
    </div>
  );
}
