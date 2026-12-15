import { L, V, T, split, nameOf, assemble } from "./hangul.ts";
export const modules = [
  "Prvé kórejské slová",
  "Stavba kórejských slov",
  "Zvuky, ktoré treba rozlišovať",
  "Úplný hangul",
  "Ako znie prirodzená kórejčina",
  "Spoznávame sa",
  "Jedlo a nákupy",
  "Môj každodenný život",
  "Cestovanie a orientácia",
  "Ľudia a vzťahy",
  "Minulosť a budúcnosť",
  "Samostatná komunikácia",
];
export const pilot = [
  [
    "ㅇㅏㅣ",
    "아이",
    "a-i",
    "아이",
    "Čítaj zľava doprava. V oboch slabikách je vľavo ㅇ. Na začiatku slabiky sa nevyslovuje, takže počuješ iba samohlásku napravo.",
    "아|이",
    "아 je prvá slabika slova 아이. Zvislá čiara s krátkym ťahom doprava je ㅏ.",
  ],
  [
    "ㅗㅜ",
    "오이",
    "o-i",
    "ㅗ오ㅜ우이",
    "V slabike 오 je tiché ㅇ nad vodorovnou samohláskou ㅗ. V slabike 이 je ㅇ vľavo od zvislej samohlásky ㅣ. Poloha krúžku sa teda mení podľa tvaru samohlásky.",
    "오|우",
    "V 오 („o“) je krátky ťah nad čiarou. V 우 („u“) je pod ňou. Slovo 오이 sa začína na 오.",
  ],
  [
    "ㅠㅛ",
    "우유",
    "u-yu",
    "우유",
    "Druhý krátky ťah pridáva na začiatok samohlásky zvuk podobný slovenskému j. Porovnaj 우 a 유, potom 오 a 요. V 우유 čítaj obe slabiky plynulo.",
    "유|요",
    "Dva ťahy pod čiarou označujú ㅠ. V slabike 유 počuješ približne ju.",
  ],
  [
    "ㅁㄴ",
    "나무",
    "na-mu",
    "나무",
    "V 나 už začiatok počuť. ㄴ vyslov ako n. V 무 zavri pery pri ㅁ a potom ich zaokrúhli pri ㅜ. Štvorec ㅁ sa píše tromi ťahmi.",
    "무|누",
    "Začiatočné ㅁ vyslov so zatvorenými perami.",
  ],
  [
    "ㅓ",
    "엄마",
    "eom-ma",
    "어엄마",
    "Pri ㅓ je krátky ťah naľavo. V 엄 sa pod dvojicu ㅇ a ㅓ zmestí ešte ㅁ. Takúto spodnú časť voláme 받침. Perami spoj koniec 엄 so začiatkom 마.",
    "엄|암",
    "V 엄 je krátka čiarka samohlásky ㅓ naľavo od zvislej čiary.",
  ],
  [
    "ㄱㅅ",
    "가수",
    "ga-su",
    "가수",
    "ㄱ sa píše jedným zalomeným ťahom. V 가 nechaj napravo miesto pre ㅏ. V 수 sa ㅅ rozšíri nad ㅜ. Prečítaj slovo bez pridania slovenskej samohlásky medzi písmená.",
    "가|사",
    "Slabiku 가 začína zalomené ㄱ.",
  ],
  [
    "ㅂ",
    "밥",
    "bap",
    "바밥",
    "V 밥 vidíš dvakrát ㅂ. Hore ním otvoríš slabiku, dolu zatvoríš pery bez počuteľného uvoľnenia. Na koniec nepridaj žiadne ďalšie u ani e.",
    "밥|바",
    "Spodné ㅂ uzatvára slabiku 밥.",
  ],
  [
    "ㄹ",
    "물",
    "mul",
    "ㅁㅜㄹ무물",
    "Pri 무 zmenši horné ㅁ a pod vodorovnú samohlásku ㅜ vlož ㄹ. Koncové ㄹ znie podobne ako l. V 물을 sa spája s ďalšou samohláskou a počuješ [무를].",
    "물|무",
    "Koncové ㄹ sa zmestí pod celú dvojicu ㅁ a ㅜ.",
  ],
  [
    "ㅡㅐㅔ",
    "개",
    "gae",
    "으개게",
    "Pri ㅡ drž jazyk vysoko a pery nechaj uvoľnené. V ㅐ je krátka čiarka medzi dvoma zvislými čiarami, v ㅔ je naľavo od nich. Mnohí ľudia v Soule vyslovujú 개 („pes“) a 게 („krab“) rovnako. Pri počúvaní ti pomôže kontext.",
    "개|게",
    "Pes je 개. Samohláska ㅐ vznikne spojením ㅏ a ㅣ.",
  ],
  [
    "",
    "커피",
    "keo-pi",
    "물우유",
    "V kaviarni stačí vo vete 물 주세요. („Prosím si vodu.“) vymeniť 물 za 커피 („káva“). Zdvorilá prosba 주세요 zostane rovnaká. Slovo 커피 si precvičíš po slabikách 커 a 피.",
    "우유|우요",
    "Mlieko sa končí slabikou 유.",
  ],
];
export const soundRules =
  `옷|옫|Koncové ㅅ sa pred pauzou uzavrie ako t bez výdychu.
물|물|Na konci sa ㄹ vysloví s jazykom pri ďasnách podobne ako l.
물을|무를|Pred predmetovou časticou 을 sa ㄹ vysloví na začiatku ďalšej slabiky.
물이|무리|Pred podmetovou časticou 이 počuješ krátky dotyk jazyka pri ㄹ.
밥|밥|Pri koncovom ㅂ zavri pery a vzduch neuvoľni nahlas.
국물|궁물|Pred ㅁ sa koncové ㄱ zmení na nosové ㅇ.
먹는|멍는|Pred ㄴ sa ㄱ vysloví nosovo.
입니다|임니다|Pred ㄴ prejde ㅂ do nosového ㅁ.
학교|학꾜|Po koncovom ㄱ sa nasledujúce ㄱ vysloví napäto.
좋다|조타|ㅎ dodá nasledujúcemu ㄷ prídych.
좋아요|조아요|Pred samohláskovou koncovkou tu ㅎ zaniká.
같이|가치|Koncové ㅌ sa pred príponou 이 zmení na ㅊ.
굳이|구지|Pred príponou 이 sa ㄷ vysloví ako ㅈ.
신라|실라|Vedľa ㄹ sa ㄴ zmení na ㄹ.
설날|설랄|Po ㄹ sa v tomto slove ㄴ vyslovuje ako ㄹ.
읽다|익따|Z ㄺ počuť ㄱ a ďalšie ㄷ sa napne.
읽어요|일거요|Pred samohláskovou koncovkou sa ㄺ rozdelí medzi dve slabiky.
읽고|일꼬|Pred ㄱ sa v tomto slovesnom kmeni zachová ㄹ.
값|갑|Z koncového ㅄ počuť pred pauzou len ㅂ.
값이|갑씨|Pred 이 sa druhá časť ㅄ presunie a vysloví napäto.
앉다|안따|Z ㄵ počuť pred ㄷ len ㄴ a ㄷ sa napne.
많이|마니|Pri ㄶ pred 이 zaniká ㅎ a ㄴ sa presunie.
닭|닥|V 닭 sa pred pauzou zachová ㄱ.
꽃|꼳|Koncové ㅊ sa pred pauzou vysloví ako zatvorené t.
꽃이|꼬치|Pred podmetovou časticou 이 sa pôvodné ㅊ opäť ozve.
깻잎|깬닙|V tejto zloženine sa pridá ㄴ a susedné zakončenie sa mu prispôsobí.
희망|히망|Po spoluhláske sa ㅢ vyslovuje ako ㅣ.
의자|의자|Na začiatku slova po tichom ㅇ vyslov obe časti ㅢ.
회의|회의 / 회이|Mimo prvej slabiky je prípustné aj zjednodušenie 의 na 이.
나의|나의 / 나에|Privlastňovaciu časticu 의 môžeš vysloviť aj ako 에.`
    .split("\n")
    .map((l) => l.split("|"));
// One situation per lesson: title, vocabulary, question, gloss, model response, gloss, teaching note.
const rows = `Moje prvé kórejské písmená|아이 dieťa,아기 bábätko,이 zub|누구예요?|Kto je to?|아이예요.|Je to dieťa.|Slovo 아이 už poznáš. Keď zaň pridáš 예요, z „dieťa“ vznikne zdvorilá odpoveď „Je to dieťa.“ Dnes si stačí zapamätať 아이.
Prečo sa písmená presúvajú?|오이 uhorka,오 päť,이 dva|뭐예요?|Čo je to?|오이예요.|Je to uhorka.|뭐 znamená „čo“. Na otázku môže stačiť aj krátka odpoveď s názvom veci.
Sladké mlieko|우유 mlieko,여우 líška,요리 varenie|뭐 마셔요?|Čo piješ?|우유 마셔요.|Pijem mlieko.|마셔요 je zdvorilý tvar slovesa 마시다. Z kontextu vieme, kto pije.
Píšeme prvé spoluhlásky|나무 strom,나 ja,누나 staršia sestra muža|뭐가 있어요?|Čo tam je?|나무가 있어요.|Je tam strom.|Po samohláske v 나무 nasleduje podmetová častica 가. 있어요 vyjadruje prítomnosť.
Mama a rodina|엄마 mama,어머니 matka,이모 teta z matkinej strany|누구예요?|Kto je to?|우리 엄마예요.|To je moja mama.|Pri členoch rodiny sa často používa 우리, doslova „náš“, aj keď po slovensky povieme „môj“.
Slová okolo nás|가수 spevák,가구 nábytok,소 krava|직업이 뭐예요?|Aké máte povolanie?|가수예요.|Som spevák.|V odpovedi môžeš vynechať „ja“. Stačí povolanie a zdvorilá koncovka.
Kórejské jedlo|밥 varená ryža,바나나 banán,밤 noc|뭐 먹어요?|Čo ješ?|밥을 먹어요.|Jem ryžu.|Po koncovej spoluhláske v 밥 pridaj 을. Pred samohláskou v 을 sa ㅂ presunie do ďalšej slabiky.
Prosím si vodu|물 voda,우유 mlieko,차 čaj,커피 káva|뭐 드릴까요?|Čo si dáte?|물 주세요.|Prosím si vodu.|주세요 je zdvorilá prosba. Môžeš povedať aj 물을 주세요. V reštaurácii je predmet jasný aj bez 을.
Rozlišujeme zvuky|개 pes,게 krab,배 hruška,그 ten|뭐가 보여요?|Čo vidíš?|개가 보여요.|Vidím psa.|Pri 보여요 sa to, čo je viditeľné, označí pomocou 이 alebo 가. Tu nasleduje 가 po samohláske.
Moja prvá malá konverzácia|커피 káva,물 voda,우유 mlieko,차 čaj|뭘 드릴까요?|Čo vám dám?|커피 주세요.|Prosím si kávu.|뭘 je skrátené 무엇을. Skús požiadať aj o čaj alebo mlieko.`;
import { replies, supplement } from "./alternatives.ts";
import { blocks, focusSets } from "./blocks.ts";
import { talk } from "./talk.ts";
import { life } from "./life.ts";
import { future } from "./future.ts";
export const extra = [blocks, talk, life, future].join("\n");
const pilotReading: Record<string, string> = {
  아이: "아이",
  아기: "아기",
  이: "이",
  오이: "오이",
  오: "오",
  우유: "우유",
  여우: "여우",
  요리: "요리",
  나무: "나무",
  나: "나",
  누나: "누나",
  엄마: "엄마",
  어머니: "어머니",
  이모: "이모",
  가수: "가수",
  가구: "가구",
  소: "소",
  바나나: "바나나",
  밤: "밤",
  차: "차",
  커피: "커피",
  개: "개",
  게: "게",
  배: "배",
  그: "그",
};
const categories = [
  ["Zámeno", "나 저 우리 여기 거기 저기 저쪽 이것 그것 저것 뭐 누구 너"],
  [
    "Príslovka",
    "빨리 진짜 조금 왜 거의 많이 같이 함께 굳이 천천히 다시 안녕히 또 덜 너무 매일 보통 항상 자주 가끔 전혀 별로 한번 똑바로 잘 더 가장 제일 서로 이따 아직 벌써 만약 먼저 나중에 그리고 꼭 일찍 늦게 계속 앞으로 열심히",
  ],
  ["Prívlastok", "그 내 제 몇 같은 지난 다른"],
  [
    "Číslovka",
    "오 하나 여덟 스물 서른 마흔 쉰 영 둘 셋 넷 다섯 여섯 일곱 아홉 삼 사 육 칠 팔 구 십 백 천 만",
  ],
  [
    "Ustálený výraz",
    "안녕 네 안녕하세요 감사합니다 반갑습니다 아니요 괜찮아요 걸어서 놀러",
  ],
  ["Otázkový výraz", "언제 얼마 며칠"],
];
function wordClass(ko: string, sk: string) {
  if (ko.includes(" ")) return "Slovné spojenie";
  if (ko.endsWith("다") && ko !== "바다")
    return sk.startsWith("byť ") ||
      "싫다 아프다 좋다 괜찮다 없다 있다 편하다 고맙다 반갑다 미안하다"
        .split(" ")
        .includes(ko)
      ? "Opisné sloveso"
      : "Sloveso";
  if (["dva", "nula v telefónnom čísle", "jeden", "desať"].includes(sk))
    return "Číslovka";
  return (
    categories.find(([, set]) => set.split(" ").includes(ko))?.[0] ??
    "Podstatné meno"
  );
}
export function parse(line: string, i: number) {
  const [title, list, q, qs, a, as, note] = line.split("|");
  const words = (list + (i >= 50 && i < 60 ? "," + supplement[i - 50] : ""))
    .split(",")
    .map((p) => {
      const cut = p.search(/ (?=[^가-힣])/u);
      const ko = p.slice(0, cut),
        sk = p.slice(cut + 1);
      return {
        ko,
        sk,
        part: wordClass(ko, sk),
        reading: soundRules.find((r) => r[0] === ko)?.[1] ?? pilotReading[ko],
      };
    });
  const [letters, focus, roman, path, why, contrast, explain] = pilot[i] ?? [
    focusSets[i - 10] || "",
    words[0].ko,
    "",
    words[0].ko.replaceAll(" ", ""),
    note,
    "",
    "",
  ];
  const [alt, altSk] = replies[i];
  return {
    alt,
    altSk,
    source: "Vlastné učivo · podľa tém Sejong a noriem 국립국어원",
    status: i < 10 ? "Pilotný modul" : "Pracovná verzia",
    prerequisite: i || undefined,
    id: i + 1,
    title,
    words,
    q,
    qs,
    a,
    as,
    note,
    letters,
    focus,
    roman,
    path: [...new Set((i >= 30 || [...letters].every(x => path.includes(x)) ? "" : letters) + path)],
    why,
    contrast: contrast.split("|"),
    explain,
  };
}
export const lessons = [rows, extra]
  .filter(Boolean)
  .join("\n")
  .split("\n")
  .map(parse);
export type Lesson = ReturnType<typeof parse>;
export const vocab = lessons
  .flatMap((l) => l.words.map((w) => ({ ...w, id: l.id })))
  .filter(
    (w, i, arr) => arr.findIndex((v) => w.ko === v.ko && w.sk === v.sk) === i,
  );
export function prompts(n = lessons.length) {
  const all = lessons.slice(0, n),
    letters = new Set(all.flatMap((l) => [...l.letters]));
  if (n >= 40) for (const x of L + V + T.slice(1)) letters.add(x);
  return [
    ...new Set(
      [...letters]
        .flatMap((x) => [
          nameOf(x),
          L.includes(x) ? assemble(x, "ㅏ") : nameOf(x),
        ])
        .concat(
          all.flatMap((l) => [
            l.a,
            l.q,
            l.alt,
            ...l.words.flatMap((w) => [w.ko, ...w.ko.replaceAll(" ", "")]),
          ]),
          n >= 40 ? soundRules.map((r) => r[0]) : [],
          [
            "물을 주세요.",
            "저는 커피를 마셔요.",
            "저는 우유를 마셔요.",
            "저는 물을 마셔요.",
            "저는 차를 마셔요.",
            "차 주세요.",
            "우유 주세요.",
          ],
        ),
    ),
  ].filter((x) => x && split(x[0]).length > 1);
}
