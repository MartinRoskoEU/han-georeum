import { lessons } from "./course";
import { useState } from "react";
import { Sound, Recorder } from "./Audio";
import { useApp } from "./context";

type Line = [string, string];
type Turn = { prompt: Line; answers: Line[]; tip: string };
const choices: Turn[] = [
  {
    prompt: ["어서 오세요.", "Vitajte."],
    answers: [
      ["안녕하세요.", "Dobrý deň."],
      ["안녕하세요! 주문할게요.", "Dobrý deň, rád by som si objednal."],
    ],
    tip: "Pri vstupe stačí krátky zdvorilý pozdrav.",
  },
  {
    prompt: ["뭐 드릴까요?", "Čo si dáte?"],
    answers: [
      ["아이스 아메리카노 한 잔 주세요.", "Jedno ľadové americano, prosím."],
      ["녹차 한 잔 주세요.", "Jeden zelený čaj, prosím."],
      ["물 주세요.", "Vodu, prosím."],
    ],
    tip: "Nápoj pomenuj pred 한 잔. Za tým nasleduje zdvorilé 주세요.",
  },
  {
    prompt: ["여기서 드세요?", "Dáte si to tu?"],
    answers: [
      ["네, 여기서 마실게요.", "Áno, vypijem to tu."],
      ["아니요, 포장해 주세요.", "Nie, prosím si to so sebou."],
    ],
    tip: "여기서 znamená tu. Pri objednávke so sebou povedz 포장해 주세요.",
  },
  {
    prompt: ["카드로 하시겠어요?", "Budete platiť kartou?"],
    answers: [
      ["네, 카드로 할게요.", "Áno, zaplatím kartou."],
      ["아니요, 현금으로 할게요.", "Nie, zaplatím v hotovosti."],
    ],
    tip: "Na vyjadrenie spôsobu platby použi 로 po samohláske a 으로 po koncovej spoluhláske okrem ㄹ.",
  },
  {
    prompt: ["물 여기 있습니다.", "Tu máte vodu."],
    answers: [
      ["감사합니다.", "Ďakujem."],
      ["고맙습니다.", "Ďakujem vám."],
    ],
    tip: "Obe možnosti sú zdvorilé poďakovania.",
  },
];
export function Cafe() {
  const { go, record } = useApp();
  const [log, set] = useState<Line[]>([]),
    [translate, show] = useState(true),
    [help, hint] = useState(false);
  const water = log[3]?.[0] === "물 주세요.",
    takeaway = log[5]?.[0].startsWith("아니요");
  const step = log.length / 2 + (water ? 2 : 0);
  const turn = choices[step] ?? choices[4];
  const prompt: Line =
    step === 4 && !water
      ? takeaway
        ? ["포장해 드렸습니다.", "Tu je vaša objednávka so sebou."]
        : ["음료 나왔습니다.", "Váš nápoj je pripravený."]
      : turn.prompt;
  const pair = (line: Line, i: number) => (
    <div key={i} className={"bubble " + (i % 2 ? "mine" : "")}>
      <b lang="ko">{line[0]}</b> <Sound text={line[0]} />
      {translate && <small>{line[1]}</small>}
    </div>
  );
  return (
    <section className="panel stack">
      <div className="row between">
        <h2>V kaviarni</h2>
        <button
          className="chip"
          aria-pressed={translate}
          onClick={() => show(!translate)}
        >
          Preklad
        </button>
      </div>
      {log.map(pair)}
      {step === 5 ? (
        <>
          <h2>Objednávka je vybavená.</h2>
          <div className="row wrap">
            <button className="soft" onClick={() => set([])}>
              Skúsiť inú objednávku
            </button>
            <button
              className="primary"
              onClick={() => go("Slovník", { tab: 3 })}
            >
              Ďalšie rozhovory
            </button>
          </div>
        </>
      ) : (
        <>
          {pair(prompt, log.length)}
          <p>Najprv odpovedz nahlas. Potom vyber svoju repliku.</p>
          {turn.answers.map((a) => (
            <button
              key={a[0]}
              className="soft stack"
              onClick={() => {
                if (step < 4 && !water && a[0] !== "물 주세요.")
                  record(
                    4,
                    lessons[[50, 9, 63, 68][step]].a,
                    translate || help ? 1 : 2,
                  );
                hint(false);
                set([...log, prompt, a]);
                requestAnimationFrame(() =>
                  window.scrollTo(0, document.documentElement.scrollHeight),
                );
              }}
            >
              <span lang="ko">{a[0]}</span>
              {translate && <span>{a[1]}</span>}
            </button>
          ))}
          <button className="text" onClick={() => hint(true)}>
            Ako odpovedať?
          </button>
          {help && <p className="hint">{turn.tip}</p>}
          <Recorder key={step} />
        </>
      )}
    </section>
  );
}
