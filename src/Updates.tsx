import { useEffect, useRef, useState } from "react";
import { Download, RefreshCw, CircleCheck } from "lucide-react";
import releases from "./releases.json";

type Release = (typeof releases)[number];
const current = releases[0];
const prefix = "han-georeum-update-";
const supported = import.meta.env.PROD && "serviceWorker" in navigator;
function read(key: string) {
  try {
    return localStorage.getItem(prefix + key);
  } catch {
    return null;
  }
}
function remember(key: string, value: string) {
  try {
    localStorage.setItem(prefix + key, value);
  } catch {
    /* Optional display state. */
  }
}

function request<T>(worker: ServiceWorker, message: string) {
  return new Promise<T>((resolve, reject) => {
    const { port1, port2 } = new MessageChannel();
    const timeout = setTimeout(() => {
      port1.close();
      reject(Error());
    }, 10000);
    port1.onmessage = (event) => {
      clearTimeout(timeout);
      port1.close();
      resolve(event.data);
    };
    worker.postMessage(message, [port2]);
  });
}

type Phase =
  "idle" | "checking" | "installing" | "current" | "failed" | "offline";
export function useUpdates(
  saveProgress: () => Promise<boolean>,
  migrated: boolean,
) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [last, setLast] = useState(() => Number(read("checked")) || 0);
  const [pending, setPending] = useState<{
    worker: ServiceWorker;
    release: Release;
  }>();
  const [dismissed, dismiss] = useState<ServiceWorker>();
  const [applying, setApplying] = useState(false);
  const [problem, setProblem] = useState("");
  const [ready, setReady] = useState(false);
  const [confirmed, confirm] = useState(() => {
    const previous = read("version");
    return migrated || (!!previous && previous !== current.version);
  });
  const check = useRef(() => {});

  useEffect(() => {
    if (!supported) return;
    remember("version", current.version);
    const sw = navigator.serviceWorker;
    let registration: ServiceWorkerRegistration | undefined;
    let checking = false,
      disposed = false,
      checked = 0;
    let observed: ServiceWorker | null = null;
    function success() {
      checked = Date.now();
      remember("checked", String(checked));
      setLast(checked);
      setPhase("current");
    }
    function observe() {
      const worker = registration?.installing || registration?.waiting;
      if (!worker || observed === worker) return;
      observed = worker;
      const changed = async () => {
        if (disposed || observed !== worker) return;
        if (worker.state === "installing") setPhase("installing");
        if (worker.state === "redundant") {
          setPending(undefined);
          setPhase("failed");
        }
        if (worker.state === "activated") {
          setPending(undefined);
          success();
        }
        if (worker.state === "installed" && registration?.active) {
          try {
            const release = await request<Release>(worker, "release");
            if (worker.state === "installed" && observed === worker) {
              setPending({ worker, release });
              setProblem("");
              success();
            }
          } catch {
            observed = null;
            setPhase("failed");
          }
        }
      };
      worker.addEventListener("statechange", changed);
      void changed();
    }
    async function run() {
      if (checking) return;
      if (!navigator.onLine && registration) {
        setPhase("offline");
        return;
      }
      checking = true;
      setPhase("checking");
      try {
        if (!registration) {
          registration = await sw.register("./sw.js", {
            updateViaCache: "none",
          });
          if (disposed) return;
          registration.addEventListener("updatefound", observe);
          void sw.ready.then(() => setReady(true));
        }
        if (
          !registration.installing &&
          !registration.waiting &&
          navigator.onLine
        )
          await registration.update();
        observe();
        if (!registration.installing && !registration.waiting) {
          if (navigator.onLine) success();
          else setPhase("offline");
        } else if (registration.waiting && !registration.installing)
          setPhase("idle");
      } catch {
        setPhase(navigator.onLine ? "failed" : "offline");
      } finally {
        checking = false;
      }
    }
    check.current = run;
    const resume = () => {
      if (!document.hidden && Date.now() - checked >= 3600000) void run();
    };
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("online", run);
    void run();
    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("online", run);
      registration?.removeEventListener("updatefound", observe);
    };
  }, []);

  useEffect(() => {
    if (!confirmed) return;
    const timer = setTimeout(() => confirm(false), 8000);
    return () => clearTimeout(timer);
  }, [confirmed]);

  async function apply() {
    if (!pending || applying) return;
    setApplying(true);
    setProblem("");
    const worker = pending.worker;
    const elsewhere = "Zavri ostatné okná aplikácie a skús to znova.";
    try {
      if ((await request<string>(worker, "preflight")) === "busy") {
        setProblem(elsewhere);
        return;
      }
      try {
        if (!(await saveProgress())) {
          setProblem(
            "Pokrok sa zmenil v inom okne. Exportuj si pokrok a znova otvor aplikáciu.",
          );
          return;
        }
      } catch {
        setProblem(
          "Pokrok sa nepodarilo uložiť. Aktualizácia je pozastavená. Skús to znova alebo exportuj pokrok.",
        );
        return;
      }
      const sw = navigator.serviceWorker;
      if ((await request<string>(worker, "activate")) === "busy") {
        setProblem(elsewhere);
        return;
      }
      if (sw.controller !== worker) {
        await new Promise<void>((resolve, reject) => {
          const changed = () => {
            clearTimeout(timeout);
            sw.controller === worker ? resolve() : reject();
          };
          const timeout = setTimeout(() => {
            sw.removeEventListener("controllerchange", changed);
            reject();
          }, 15000);
          sw.addEventListener("controllerchange", changed, { once: true });
        });
      }
      location.reload();
    } catch {
      setProblem("Aktualizácia sa nepodarila. Skús to znova.");
    } finally {
      setApplying(false);
    }
  }
  return {
    phase,
    last,
    pending,
    dismissed,
    dismiss,
    applying,
    problem,
    ready,
    confirmed,
    check,
    apply,
  };
}

type Updates = ReturnType<typeof useUpdates>;
function Notes({ release }: { release: Release }) {
  return (
    <div>
      <div className="row wrap between">
        <strong>Verzia {release.version}</strong>
        {release.date && (
          <small>
            {new Date(release.date + "T12:00:00").toLocaleDateString("sk-SK")}
          </small>
        )}
      </div>
      <ul>
        {release.changes.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  );
}

export function UpdatePanel({
  updates: u,
  settings = false,
  online,
}: {
  updates: Updates;
  settings?: boolean;
  online: boolean;
}) {
  const pending = u.pending;
  const show = pending && (settings || pending.worker !== u.dismissed);
  if (!settings && !show)
    return u.confirmed ? (
      <p role="status" className="hint row">
        <CircleCheck />
        Aplikácia bola aktualizovaná na verziu {current.version}.
      </p>
    ) : null;
  const busy = u.phase === "checking" || u.phase === "installing";
  const status = {
    idle: "Kontrola ešte neprebehla.",
    checking: "Kontrolujem aktualizácie…",
    installing: "Sťahujem súbory na používanie bez internetu…",
    current: "Používaš aktuálnu verziu.",
    failed: "Kontrola alebo sťahovanie zlyhali. Skús to znova.",
    offline: "Na kontrolu sa pripoj na internet.",
  };
  return (
    <section
      className={"panel stack updates" + (settings ? " mt" : " available")}
    >
      {settings && (
        <>
          <h2>O aplikácii a aktualizácie</h2>
          <div>
            <strong lang="ko">한 걸음</strong> · Verzia {current.version}
            <small className="checked">
              Posledná kontrola ·{" "}
              {u.last
                ? new Date(u.last).toLocaleString("sk-SK", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })
                : "zatiaľ žiadna"}
            </small>
          </div>
          {!pending && (
            <>
              <p role="status" aria-label="Stav aktualizácie">
                {!supported
                  ? "Aktualizácie sú dostupné v nainštalovanej aplikácii a v podporovanom prehliadači na webe."
                  : !online
                    ? status.offline
                    : status[u.phase]}
              </p>
              <button
                className="soft"
                disabled={!supported || !online || busy}
                onClick={() => u.check.current()}
              >
                <RefreshCw size={18} />
                Skontrolovať aktualizácie
              </button>
            </>
          )}
        </>
      )}
      {show && (
        <div className="stack">
          <h2 className="row">
            <Download size={22} />
            Nová verzia je pripravená
          </h2>
          <Notes release={pending.release} />
          <p>Pred reštartom uložíme tvoj pokrok.</p>
          {u.problem && <p role="alert">{u.problem}</p>}
          <div className="row wrap">
            <button className="primary" disabled={u.applying} onClick={u.apply}>
              {u.applying ? "Aktualizujem…" : "Aktualizovať teraz"}
            </button>
            {!settings && (
              <button
                className="soft"
                disabled={u.applying}
                onClick={() => u.dismiss(pending.worker)}
              >
                Neskôr
              </button>
            )}
          </div>
        </div>
      )}
      {settings && (
        <details>
          <summary>História zmien</summary>
          {releases.map((r) => (
            <Notes key={r.version} release={r} />
          ))}
        </details>
      )}
    </section>
  );
}
