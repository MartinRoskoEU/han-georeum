# <span lang="ko">한 걸음</span> · Krok za krokom ku kórejčine · Hlas Sori od elevenlabs.io

Slovenská offline aplikácia na štúdium modernej kórejčiny používanej v Južnej Kórei. Prvých desať lekcií tvorí pilot. Lekcie 11 až 120 sú prístupné ako pracovná verzia na jazykovú a pedagogickú revíziu. Program neprideľuje certifikáty.

[Otvoriť aplikáciu](https://martinroskoeu.github.io/han-georeum/) · [QR kód](han-georeum-qr.png) · [Developer guide](#developer-guide)

Na Androide otvor odkaz v Chrome, počkaj na text „Pripravené aj bez internetu“ a v ponuke vyber inštaláciu na plochu.

Lekcie 1 až 10 obsahujú 103 syntetických nahrávok Sori od elevenlabs.io. Vznikli na bezplatnom pláne pre nekomerčnú výučbu. Pozri [podmienky publikovania](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform). Ďalšie práva na šírenie ani komerčné použitie sa týmto neudeľujú.

## Učenie

Reproduktor nad plochou prehrá názov spoluhlásky, samohlásku alebo práve písanú slabiku. Počas písania slova môžeš prehrať aj celé slovo. Zvuk zachová rozpracované ťahy. Pri písaní spamäti sa prehratie počíta ako pomoc. V diktáte počuješ celé zadanie bez nápovedy po slabikách. Prehrávanie funguje len pri položkách, pre ktoré máš nahrávku.

Slovo píš po jednej slabike. Napríklad pri <span lang="ko">아이</span> najprv využi celé políčko na <span lang="ko">아</span>. Po správnom zápise si vypočuješ <span lang="ko">아</span> a plocha sa vyčistí. Do prázdneho políčka napíš <span lang="ko">이</span>. Potom zaznie <span lang="ko">이</span> aj celé <span lang="ko">아이</span>. Automatické čítanie môžeš vypnúť v časti Nastavenia → Písanie.

V režime Spamäti nájdeš pri slovách z prvých desiatich lekcií aj prepis aktuálnej slabiky. Pri <span lang="ko">아이</span> sa najprv zobrazí „a“ a potom „i“. Tlačidlom „Ukázať slabiku“ si môžeš odkryť jej zápis aj predlohu ťahov. Keď predlohu znova skryješ, tvoje ťahy zostanú na ploche. Aplikácia započíta tento pokus ako písanie s pomocou. V diktáte sa prepis nezobrazuje.

V lekciách 1 až 9 stačí poskladať známe slovo z prebratých slabík alebo písmen. V prvej lekcii čítaj <span lang="ko">아</span> ako „a“ a <span lang="ko">이</span> ako „i“. Spolu tvoria <span lang="ko">아이</span> (dieťa). Celú vetu uvidíš až potom ako ukážku so slovenským prekladom. V 10. lekcii si objednáš nápoj s pomocou slovenských významov.

V ďalších rozhovoroch si najprv pozri príklad so slovenským prekladom. Potom vyber jednu vhodnú odpoveď a skús odpovedať nahlas. Ak máš nahrávku otázky, prehrá sa bez textu. Inak si otázku prečítaš. Svoju odpoveď porovnaj so vzorom. Mikrofón je voliteľný. Pri opakovaní už známych rozhovorov sa ukážka vynechá. Od 41. lekcie môže po úspešných opakovaniach nasledovať aj vlastný zápis odpovede.

1. V nastaveniach si môžeš zvoliť meno, denný cieľ, veľkosť textu, nočný režim a parametre pera. Režim „Písať iba dotykovým perom“ nechaj pri písaní prstom vypnutý.
2. V pilotnej lekcii vyber slabiku, potom jej jednotlivé písmená. Časť výrazu označená ako ukážka sa preberie neskôr.
3. V lekcii sleduj ukážku, potom obťahuj znak od červeného bodu a druhýkrát podľa svetlej predlohy. Po každom ťahu zdvihni prst. Celé slovo najprv odpíš a potom ho napíš spamäti. Ak je dostupná nahrávka, nasleduje diktát. Ak sa zvuk nespustí sám, klepni na reproduktor.
4. Po poslednom očakávanom ťahu sa znak vyhodnotí automaticky. Pri zhode aspoň 80 % sa po sekunde zobrazí ďalšia úloha. V časti Nastavenia → Písanie môžeš zvýšiť hranicu na 90 %. Percento je geometrický odhad. Pri slabšom výsledku môžeš opraviť posledný ťah, začať odznova alebo zápis posúdiť sám. Pri písaní na papieri sa hodnotíš sám.
5. Vo voľnom tréningu v časti Písanie môžeš zmeniť režim ručne, poskladať vlastnú slabiku alebo napísať celé slovo. Vlastné vety sa precvičujú po slabikách. Medzery a interpunkcia sa na ploche nehodnotia.
6. V časti Slovník vyhľadávaj aj bez slovenskej diakritiky. Vyskúšaj Gramatiku, Výslovnosť a Rozhovory → V kaviarni. Pri vlastných odpovediach program pozná iba pripravené varianty.
7. V časti Kurz otvor kontrolné body, skúšky z modulov alebo samostatné skúšky. Knižnica výslovnosti rozlišuje zápis a orientačný výslovnostný prepis v hranatých zátvorkách.
8. V časti Môj pokrok nájdeš denník, výsledky a najbližšie opakovania. Štatistika úspešnosti sa týka precvičených položiek. Počúvanie bez nahrávok ostáva bez hodnotenia.

## Ochrana údajov a aktualizácie

Aplikácia neodosiela rukopis, hlas ani študijné údaje. Vlastná hlasová ukážka sa prehráva z pamäte. Po odchode z cvičenia sa zahodí. História najviac 20 obrázkov rukopisu je voliteľná. Pokrok v IndexedDB je viazaný na konkrétny pôvod, prehliadač a profil. Pri zmazaní dát, odinštalovaní alebo uvoľňovaní miesta ho môžeš stratiť. Pred aktualizáciou alebo zmenou zariadenia použi Nastavenia → Exportovať pokrok. Import platnej zálohy po potvrdení nahrádza aktuálne údaje, nezlučuje ich. Verzia 0.2.0 číta aj staršie zálohy vo formátoch 1 a 2. Pri prevode uloženého pokroku na formát 3 si ponechá miestnu kópiu pôvodného záznamu. Aj tú môžeš stratiť pri vymazaní dát.

Zvuk ostáva oddelený. Importuj iba vlastné dôveryhodné balíky. IndexedDB nie je šifrovaný trezor. Iné weby na rovnakom pôvode majú spoločnú hranicu dôvery aj pri inej ceste.

Aplikácia hľadá aktualizácie pri otvorení, po návrate pripojenia a pri návrate z pozadia po hodinovom odstupe od poslednej úspešnej kontroly. Na obrazovke Domov sa po stiahnutí zobrazí ponuka **Aktualizovať teraz** alebo **Neskôr**. Počas lekcie ťa aplikácia nepreruší. Ak máš otvorených viac okien aplikácie, pred aktualizáciou ich zavri a nechaj si len jedno.

V časti **Nastavenia → O aplikácii a aktualizácie** nájdeš číslo verzie, poslednú kontrolu, ručnú kontrolu a históriu zmien. Odloženú aktualizáciu môžeš spustiť aj tu. Po zatvorení všetkých okien sa môže aktivovať sama. Pri prechode z verzie 0.1.0 otvor aplikáciu online, nechaj ju stiahnuť nové súbory, zavri všetky jej okná aj karty v Chrome a po chvíli ju znova otvor. Údaje aplikácie nemaž.

Vlastný dôveryhodný zvukový balík môžeš pridať cez Nastavenia → Zvukové balíky → Importovať balík ZIP. Potom otvor Počúvanie. Ďalší import doplní nahrávky a nahradí tie s rovnakým textom. Zvuk sa nezahrnie do exportu pokroku.

## Developer guide

Open the `han-georeum` directory containing this file, `package.json` and its own `.git` in VS Code or Codex. Start with [repository instructions](AGENTS.md) or [current work](docs/ROADMAP.md).

- **Teaching** · [Research and references](docs/RESEARCH.md) · [Curriculum and content format](docs/CURRICULUM.md) · [Handwriting](docs/HANDWRITING.md) · [Audio packs and permissions](docs/AUDIO.md)
- **Development** · [Screen map](docs/UI_MAP.md) · [Architecture and backups](docs/ARCHITECTURE.md) · [Tests and releases](docs/TESTING.md)
- **Project history** · [Decisions and rationale](docs/DECISIONS.md)

### Local setup

Use Node.js 24 and npm. From a clean checkout in PowerShell run

```powershell
npm ci --ignore-scripts
npm run build
npm run preview -- --host 127.0.0.1 --port 4175 --strictPort
```

Open the [local preview](http://127.0.0.1:4175/). Reuse an existing preview if running. Use `npm run dev` for development. Offline mode requires a production build.

For Android use the public HTTPS link above. The computer’s loopback address is local to that computer. For USB testing with Android Debug Bridge already configured, the device owner can run `adb reverse tcp:4175 tcp:4175` and open the same loopback URL on the phone. Transfer progress by backup when changing origin or port.

### Verification and publishing

Run `npm test`, `npm run build` and `npm run e2e` for full local verification. See the [test matrix and release checklist](docs/TESTING.md) for targeted checks, Android trials and deployment. Pushes to `main` can publish to GitHub Pages. Keep the parent workspace and `.local/` private. Review [audio restrictions](docs/AUDIO.md) before generating, replacing or distributing clips.

### Content and rights

The explanations, dialogues, stroke templates and landscape were created for this project. [Research notes](docs/RESEARCH.md) link the National Institute of Korean Language, pronunciation standards, Korean Basic Dictionary and Sejong resources. Part-of-speech categories are provisional and independent language review remains open. Local Noto font licenses ship in `dist`. No license has been granted for the original content or code. Private audio requires separate redistribution permission.
