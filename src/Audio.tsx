import { useEffect, useRef, useState } from "react";
import { Volume2, Mic, Square, Repeat, Pause } from "lucide-react";
import { db, included } from "./model";
import { useApp } from "./context";
let operation = 0;
let player: HTMLAudioElement | undefined,
  url = "";
export function stop() {
  operation++;
  player?.pause();
  if (url) URL.revokeObjectURL(url);
  url = "";
  player = undefined;
}
async function loadClip(text: string, op: number) {
  const blob = (await (await db)?.get("audio", text)) ?? included.get(text);
  if (op !== operation || !blob) return;
  url = URL.createObjectURL(blob);
  player = new Audio(url);
  return player;
}

// Use the same player as the speaker buttons. A new play request cancels the queue.
export async function readWriting(
  texts: string[],
  signal: AbortSignal,
  announce: (text: string) => void,
) {
  for (const text of texts) {
    if (signal.aborted) return;
    stop();
    const op = operation;
    const cancel = () => {
      if (op === operation) stop();
    };
    signal.addEventListener("abort", cancel, { once: true });
    try {
      const sound = await loadClip(text, op);
      if (!sound) return;
      await new Promise<void>((done) => {
        const finish = () => {
          window.clearTimeout(timer);
          sound.onended =
            sound.onpause =
            sound.onerror =
            sound.onplaying =
              null;
          done();
        };
        const timer = window.setTimeout(finish, 10000);
        sound.onplaying = () => announce(text);
        sound.onended = sound.onpause = sound.onerror = finish;
        sound.play().catch(finish);
      });
    } catch {
      // Reading aloud is optional, even if a local audio file is damaged.
    } finally {
      signal.removeEventListener("abort", cancel);
    }
    if (op !== operation) return;
    stop();
  }
}
export function Sound({
  text,
  full = false,
  caption,
  description = caption,
  autoPlay = false,
  onListen,
}: {
  text: string;
  full?: boolean;
  caption?: string;
  description?: string;
  autoPlay?: boolean;
  onListen?: () => void;
}) {
  const { audio } = useApp();
  const [slow, speed] = useState(false),
    [loop, repeat] = useState(false),
    [error, fail] = useState(false),
    [playing, set] = useState(false);
  const available = audio.includes(text);
  const action = playing ? "Pozastaviť" : "Vypočuť";
  const label = !available
    ? "Nahrávka zatiaľ nie je dostupná" +
      (description ? " – " + description : "")
    : description
      ? action + " – " + description
      : action;
  useEffect(() => {
    set(false);
    fail(false);
    if (autoPlay && available) void play(true);
    return stop;
  }, [text, autoPlay, available]);
  async function play(automatic = false) {
    if (!available) return;
    if (playing) {
      stop();
      set(false);
      return;
    }
    stop();
    const op = operation;
    try {
      const sound = await loadClip(text, op);
      if (op !== operation) return;
      if (!sound) throw Error();
      sound.onpause = () => set(false);
      sound.loop = loop;
      sound.playbackRate = slow ? 0.75 : 1;
      await sound.play();
      if (op !== operation) return;
      set(true);
      onListen?.();
    } catch {
      if (!automatic && op === operation) fail(true);
    }
  }
  return (
    <span className="inline">
      <button
        className={
          (caption ? "sound-caption " : "round ") +
          (available ? "jade" : "muted")
        }
        disabled={!available}
        title={label}
        aria-label={label}
        onClick={() => play()}
      >
        {playing ? <Pause /> : <Volume2 />}
        {caption}
      </button>
      {full &&
        (available ? (
          <>
            <button
              className="chip"
              onClick={() => {
                if (playing && player) player.playbackRate = slow ? 1 : 0.75;
                speed(!slow);
              }}
            >
              {slow ? "0,75×" : "1×"}
            </button>
            <button
              aria-label="Opakovať"
              aria-pressed={loop}
              className="round"
              onClick={() => {
                if (playing && player) player.loop = !loop;
                repeat(!loop);
              }}
            >
              <Repeat />
            </button>
          </>
        ) : (
          <small>Pre tento výraz zatiaľ nemáme nahrávku.</small>
        ))}
      {error && <small>Nahrávku sa nepodarilo prehrať.</small>}
    </span>
  );
}
export function Recorder() {
  const alive = useRef(true);
  useEffect(
    () => () => {
      alive.current = false;
    },
    [],
  );
  const rec = useRef<MediaRecorder | null>(null),
    [clip, set] = useState(""),
    [active, toggle] = useState(false),
    [error, fail] = useState(false);
  useEffect(
    () => () => {
      if (rec.current) {
        rec.current.ondataavailable = null;
        rec.current.stream.getTracks().forEach((t) => t.stop());
      }
      if (clip) URL.revokeObjectURL(clip);
    },
    [clip],
  );
  async function record() {
    if (active) {
      rec.current?.stop();
      return;
    }
    set("");
    fail(false);
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!alive.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const m = new MediaRecorder(stream);
      rec.current = m;
      m.ondataavailable = (e) => set(URL.createObjectURL(e.data));
      m.onstop = () => {
        toggle(false);
        m.stream.getTracks().forEach((t) => t.stop());
      };
      m.start();
      toggle(true);
      setTimeout(() => {
        if (m.state === "recording") m.stop();
      }, 30000);
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      fail(true);
    }
  }
  return (
    <div className="stack">
      <button className="soft" onClick={record}>
        {active ? (
          <>
            <Square />
            Zastaviť
          </>
        ) : (
          <>
            <Mic />
            Nahrať svoj hlas
          </>
        )}
      </button>
      {error && (
        <small>
          Mikrofón je nedostupný. Skontroluj povolenie v prehliadači.
        </small>
      )}
      {clip && (
        <>
          <audio controls src={clip} />
          <button onClick={() => set("")}>Zahodiť nahrávku</button>
        </>
      )}
      <small>
        Najviac 30 sekúnd. Nahrávka zostane len tu a po odchode sa vymaže.
      </small>
    </div>
  );
}
