import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  House,
  BookOpen,
  PenLine,
  BookMarked,
  Settings as Gear,
  CalendarDays,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  ChartNoAxesColumn,
  Check,
  Flame,
  CloudCheck,
  CloudOff,
  UserRound,
  Layers3,
  Headphones,
  Clock3,
} from "lucide-react";
import { audioKeys as allAudio, loadIncludedAudio, day, db, fresh, revise, loadProgress, save, saveBeforeUpdate, keyFor } from "./model";
import { UpdatePanel, useUpdates } from "./Updates";
import type { Progress } from "./model";
import { Context, useApp } from "./context";
import type { Page, Options } from "./context";
import { Cafe } from "./Cafe";
import { Course, Study, Exam, Review } from "./Learn";
import { Dialogue } from "./Exercises";
import { Library, Stats, Settings } from "./Library";
import { lessons, modules, vocab } from "./course";
import { Lab, Writing } from "./Writing";
import { stop } from "./Audio";
import Scene from "./Scene";
import "./style.css";

const tabs = ["Domov", "Kurz", "Písanie", "Slovník"] as const;
const icons = [House, BookOpen, PenLine, BookMarked];
function Week() {
  const { p, go } = useApp();
  const today = new Date(),
    pos = (today.getDay() + 6) % 7,
    seconds = p.seconds[day()] || 0;
  const done = Math.min(seconds / (p.goal * 60), 1);
  return (
    <section className="panel week">
      <div className="row between">
        <h2>Denný cieľ</h2>
        <button
          className="round"
          title="Štatistiky"
          aria-label="Štatistiky"
          onClick={() => go("Pokrok")}
        >
          <ChartNoAxesColumn />
        </button>
      </div>
      <div className="row daily">
        <div
          className="ring"
          style={{
            background:
              "conic-gradient(var(--jade) " +
              done * 360 +
              "deg,var(--line) 0deg)",
          }}
        >
          <div>
            <Flame size={32} strokeWidth={1.6} />
          </div>
        </div>
        <div>
          <div className="time">
            <b>{Math.floor(seconds / 60)}</b> / {p.goal} min
          </div>
          <small>
            {done >= 1
              ? "Dnešný cieľ je splnený!"
              : done > 0
                ? "Pokračuj vlastným tempom."
                : "Každá minúta sa počíta."}
          </small>
        </div>
      </div>
      <div className="days">
        {["Po", "Ut", "St", "Št", "Pi", "So", "Ne"].map((d, i) => {
          const date = new Date(today);
          date.setDate(today.getDate() + i - pos);
          const v = p.seconds[day(date)] || 0;
          return (
            <div key={i} className={pos === i ? "today" : ""}>
              <small>{d}</small>
              <span className={v >= p.goal * 60 ? "filled" : ""}>
                {v >= p.goal * 60 ? (
                  <Check size={16} />
                ) : v > 0 ? (
                  "•"
                ) : (
                  date.getDate()
                )}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
function Home({ count }: { count: number }) {
  const { p, go, audio } = useApp(),
    l = lessons[p.lesson - 1],
    step = p.steps[l.id] || 0;
  const h = new Date().getHours(),
    greeting =
      h < 5
        ? "Ahoj"
        : h < 10
          ? "Dobré ráno"
          : h < 18
            ? "Dobrý deň"
            : "Dobrý večer";
  const tasks = [
    {
      icon: Layers3,
      t: "Opakovanie",
      d: count
        ? `Na dnes ${count === 1 ? "zostáva 1 úloha" : count < 5 ? "zostávajú " + count + " úlohy" : "zostáva " + count + " úloh"}`
        : "Upevni si známe slová",
      click: () => go("Opakovanie"),
    },
    {
      icon: PenLine,
      t: "Ručné písanie",
      d: "Precvič si ťahy a slabiky",
      click: () => go("Písanie", { target: l.focus[0] }),
    },
    {
      icon: Headphones,
      t: "Počúvanie",
      d: audio.length ? "Trénuj porozumenie" : "Pridať zvukový balík",
      click: () => go(audio.length ? "Počúvanie" : "Nastavenia"),
    },
  ];
  const letters = [..."ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ"];
  return (
    <>
      <div className="row between intro">
        <div>
          <h1>
            {greeting}
            {p.name.trim() ? ", " + p.name.trim() : ""}!
          </h1>
          <p>
            {count >= p.goal
              ? "Dnes začni krátkym opakovaním."
              : step
                ? "Pokračuj tam, kde si prestal."
                : "Poďme sa spolu učiť po kórejsky."}
          </p>
        </div>
        <div className="date">
          <CalendarDays size={18} />
          {new Date().toLocaleDateString("sk-SK", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </div>
      </div>
      <article className="hero">
        <Scene />
        <div className="heroText">
          <div className="eyebrow">
            <span />
            Modul {String(Math.ceil(l.id / 10)).padStart(
              2,
              "0",
            )}　·　Lekcia {String(l.id).padStart(2, "0")}
          </div>
          <h2>{l.title}</h2>
          <p>
            {l.id === 1
              ? "Objav, ako sa z písmen ㅇ, ㅏ a ㅣ skladá slovo 아이."
              : l.a + " · " + l.as}
          </p>
          {step > 0 && <progress value={step} max="7" />}
          <button
            className="primary"
            onClick={() => go(step === 7 ? "Kurz" : "Lekcia")}
          >
            {step === 7
              ? "Vybrať lekciu"
              : step
                ? "Pokračovať v lekcii"
                : "Začať lekciu"}
            <ArrowRight size={19} />
          </button>
          <span className="duration">
            <Clock3 size={15} />
            10 min
          </span>
        </div>
      </article>
      {p.finished.length >= p.backup + 5 && (
        <button className="hint mt" onClick={() => go("Nastavenia")}>
          Máš za sebou ďalších päť lekcií. Ulož si zálohu pokroku. →
        </button>
      )}
      <div className="dashboard">
        <section className="panel train">
          <div className="row between">
            <h2>Dnešný tréning</h2>
            <button className="text" onClick={() => go("Kurz")}>
              Celý kurz
              <ChevronRight size={16} />
            </button>
          </div>
          {tasks.map(({ t, d, icon: Icon, click }, i) => (
            <button className="list" key={t} onClick={click}>
              <div className={"tile t" + i}>
                <Icon size={25} strokeWidth={1.75} />
              </div>
              <span className="grow">
                <strong>{t}</strong>
                <small>{d}</small>
              </span>
              <ChevronRight size={19} />
            </button>
          ))}
        </section>
        <Week />
      </div>
      <section className="panel mt alphabet">
        <div className="row between">
          <h2>Môj hangul</h2>
          <button className="text" onClick={() => go("Laboratórium")}>
            Poskladať slabiku
            <ChevronRight size={16} />
          </button>
        </div>
        <div className="letters">
          {letters.map((x) => (
            <button
              key={x}
              lang="ko"
              className={
                p.reviews["2:" + x]?.step
                  ? "learned"
                  : l.letters.includes(x)
                    ? "current"
                    : ""
              }
              onClick={() => go("Písanie", { target: x })}
            >
              {x}
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
type Route = { page: Page; o: Options };
function App({ init, audioKeys, migrated }: { init: Progress; audioKeys: string[]; migrated: boolean }) {
  const [p, set] = useState(init),
    state = useRef(init),
    [audio, setAudio] = useState(audioKeys);
  const [route, nav] = useState<Route>({ page: "Domov", o: {} }),
    { page, o } = route;
  const [error, warn] = useState(!db),
    [online, change] = useState(navigator.onLine);
  const lastSaved = useRef(init);
  const writing = useRef(Promise.resolve());
  const updates = useUpdates(async () => {
    await writing.current;
    const snapshot = state.current;
    const saved = await saveBeforeUpdate(snapshot, lastSaved.current);
    if (saved) lastSaved.current = snapshot;
    return saved;
  }, migrated);
  const last = useRef(Date.now());
  const [savingLesson, setSavingLesson] = useState(false);
  function update(delta: Partial<Progress>) {
    const value = { ...state.current, ...delta };
    state.current = value;
    set(value);
    const completed = delta.steps?.[value.lesson] === 7;
    if (completed) setSavingLesson(true);
    writing.current = save(value).then(() => {
      lastSaved.current = value;
    }).catch(() => warn(true)).finally(() => {
      if (completed) setSavingLesson(false);
    });
  }
  function record(s: number, ko: string, q: number) {
    const k = keyFor(s, ko),
      a = state.current.reviews;
    update({ reviews: { ...a, [k]: revise(a[k], q) } });
  }
  function go(page: Page, o: Options = {}) {
    stop();
    history.pushState({ page, o }, "");
    nav({ page, o });
    scrollTo(0, 0);
  }
  const back = () => history.back();
  useEffect(() => {
    history.replaceState({ page: "Domov", o: {} }, "");
    window.onpopstate = (e) => {
      stop();
      nav(e.state || { page: "Domov", o: {} });
      scrollTo(0, 0);
    };
    window.ononline = () => change(true);
    window.onoffline = () => change(false);
    const touch = () => {
      last.current = Date.now();
    };
    window.addEventListener("pointerdown", touch);
    window.addEventListener("keydown", touch);
    const timer = setInterval(() => {
      if (
        document.hidden ||
        Date.now() - last.current > 90000 ||
        ["Domov", "Kurz", "Pokrok", "Nastavenia"].includes(history.state?.page)
      )
        return;
      const seconds = state.current.seconds;
      update({ seconds: { ...seconds, [day()]: (seconds[day()] || 0) + 5 } });
    }, 5000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pointerdown", touch);
      window.removeEventListener("keydown", touch);
    };
  }, []);
  useEffect(() => {
    document.documentElement.className = [
      p.dark ? "dark" : "",
      p.large ? "large" : "",
      p.calm ? "calm" : "",
    ].join(" ");
  }, [p.dark, p.large, p.calm]);
  const due = Object.keys(p.reviews)
    .filter(
      (k) =>
        p.reviews[k].due <= Date.now() &&
        (!k.startsWith("3:") || audio.includes(k.slice(2))),
    )
    .sort(
      (a, b) =>
        p.reviews[b].errors - p.reviews[a].errors ||
        p.reviews[a].due - p.reviews[b].due,
    )
    .slice(0, p.goal);
  const current =
    page === "Lekcia" || page === "Skúška"
      ? "Kurz"
      : page === "Laboratórium"
        ? "Písanie"
        : page === "Rozhovor"
          ? "Slovník"
          : page;
  const l = lessons[p.lesson - 1];
  return (
    <Context.Provider
      value={{
        p,
        update,
        record,
        go,
        audio,
        refresh: async () =>
          setAudio(allAudio((await (await db)?.getAllKeys("audio")) || [])),
        back,
      }}
    >
      {updates.applying && <div role="status" className="update-overlay">Aktualizujem aplikáciu…</div>}
      <header inert={updates.applying}>
        <div className="bar">
          <button
            className="brand"
            aria-label="Han Georeum domov"
            onClick={() => go("Domov")}
          >
            <img src="./seal.svg" width="40" height="40" alt="" />
            <span lang="ko">한 걸음</span>
          </button>
          <nav>
            {tabs.map((t, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={t}
                  onClick={() => go(t)}
                  aria-current={current === t ? "page" : undefined}
                >
                  <Icon size={19} />
                  {t}
                </button>
              );
            })}
          </nav>
          <div className="row tools">
            <button
              className="round"
              title="Nastavenia"
              aria-label="Nastavenia"
              onClick={() => go("Nastavenia")}
            >
              <Gear />
            </button>
            <button
              className="avatar"
              aria-label="Môj pokrok"
              onClick={() => go("Pokrok")}
            >
              {p.name.trim()[0]?.toUpperCase() || <UserRound size={20} />}
            </button>
          </div>
        </div>
      </header>
      <main
        inert={updates.applying}
        className={
          [
            "Lekcia",
            "Opakovanie",
            "Počúvanie",
            "Laboratórium",
            "Rozhovor",
            "Skúška",
          ].includes(page)
            ? "narrow"
            : ""
        }
      >
        {error && (
          <div className="hint" role="alert">
            Ukladanie nie je dostupné. Exportuj si pokrok pred odchodom.
          </div>
        )}
        {page !== "Domov" && (
          <div className="row title">
            <button className="round" aria-label="Naspäť" onClick={back}>
              <ArrowLeft />
            </button>
            <h1>
              {page === "Lekcia"
                ? modules[Math.floor((l.id - 1) / 10)]
                : page === "Kurz"
                  ? "Môj kurz"
                  : page === "Laboratórium"
                    ? "Laboratórium hangulu"
                    : page}
            </h1>
          </div>
        )}
        <div
          key={page + JSON.stringify(o) + (page === "Lekcia" ? p.lesson : "")}
        >
          {page === "Domov" ? (
            <>
              <UpdatePanel updates={updates} online={online} />
              <Home count={due.length} />
            </>
          ) : page === "Kurz" ? (
            <Course />
          ) : page === "Písanie" ? (
            <Writing {...o} />
          ) : page === "Laboratórium" ? (
            <Lab />
          ) : page === "Lekcia" ? (
            savingLesson ? <p role="status">Ukladám výsledok lekcie…</p> : <Study />
          ) : page === "Slovník" ? (
            <Library {...o} />
          ) : page === "Pokrok" ? (
            <Stats />
          ) : page === "Nastavenia" ? (
            <>
              <Settings />
              <UpdatePanel updates={updates} online={online} settings />
            </>
          ) : page === "Rozhovor" ? (
            o.target === "cafe" ? (
              <Cafe />
            ) : (
              <div className="panel">
                <Dialogue
                  l={l}
                  done={(q) => {
                    if (l.id <= 9) record(1, l.focus, q);
                    else record(4, l.a, q);
                    back();
                  }}
                />
              </div>
            )
          ) : page === "Skúška" ? (
            <Exam code={o.exam!} />
          ) : (
            <Review
              listen={page === "Počúvanie"}
              queue={
                page === "Počúvanie"
                  ? audio.map((a) => "3:" + a)
                  : o.target === "bonus"
                    ? vocab
                        .filter((w) => w.id <= p.lesson)
                        .slice(-p.goal)
                        .map((w) => "0:" + w.ko)
                    : o.target
                      ? ["0:" + o.target]
                      : due
              }
            />
          )}
        </div>
        <footer className="row center">
          {updates.ready ? (
            <>
              <CloudCheck size={16} />
              Pripravené aj bez internetu
            </>
          ) : online ? (
            "한 걸음 · Krok za krokom"
          ) : (
            <>
              <CloudOff size={16} />
              Bez pripojenia
            </>
          )}
        </footer>
      </main>
    </Context.Provider>
  );
}
async function boot() {
  let p = fresh(),
    migrated = false,
    keys: string[] = [];
  try {
    if (!db) throw Error();
    const store = await db;
    ({ progress: p, migrated } = await loadProgress());
    await loadIncludedAudio().catch(()=>console.warn('Vstavaný zvuk sa nepodarilo načítať.'));
    keys = allAudio(await store.getAllKeys("audio"));
  } catch {
    if (db) {
      document.getElementById("root")!.textContent =
        "Pokrok sa nepodarilo bezpečne načítať. Obnov stránku alebo skontroluj prístup k úložisku. Pôvodný záznam zostal zachovaný.";
      return;
    }
  }
  createRoot(document.getElementById("root")!).render(
    <App init={p} audioKeys={keys} migrated={migrated} />,
  );
}
void boot();
