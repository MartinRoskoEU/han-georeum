# 한 걸음 · Krok za krokom ku kórejčine · Hlas Sori od elevenlabs.io

Slovenská offline aplikácia na štúdium modernej juhokórejskej kórejčiny. Prvých desať lekcií tvorí pilot. Lekcie 11 až 120 sú prístupné ako pracovná verzia na jazykovú a pedagogickú revíziu. Program neprideľuje certifikáty.

## Spustenie

Použi Node.js 24 a npm. Z tohto priečinka spusti v PowerShelli nasledujúce príkazy.

```powershell
npm ci --ignore-scripts
npm run build
npm run preview -- --host 127.0.0.1 --port 4175 --strictPort
```

[Otvoriť aplikáciu](https://martinroskoeu.github.io/han-georeum/) · [QR kód](han-georeum-qr.png)

Lekcie 1 až 10 obsahujú 103 syntetických nahrávok Sori od elevenlabs.io. Vznikli na bezplatnom pláne pre nekomerčnú výučbu. [Podmienky publikovania](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform). Ďalšie práva na šírenie ani komerčné použitie sa týmto neudeľujú.

Na tomto počítači otvor [lokálny náhľad](http://127.0.0.1:4175/). Pri vývoji použi `npm run dev`. Offline režim sa zapína až v produkčnom zostavení. Ak už náhľad beží, druhý server nespúšťaj.

Na Androide otvor HTTPS adresu v Chrome, počkaj na text „Pripravené aj bez internetu“ a v ponuke vyber inštaláciu na plochu. Adresa 127.0.0.1 na počítači nie je verejnou adresou pre telefón. Pri testovaní cez USB a už nakonfigurované Android Debug Bridge môže vlastník zariadenia použiť `adb reverse tcp:4175 tcp:4175` a otvoriť tú istú adresu na telefóne. Pri zmene adresy alebo portu prenes pokrok zálohou.

## Učenie

Reproduktor nad plochou prehrá názov spoluhlásky, samohlásku alebo práve písanú slabiku. Počas písania slova môžeš prehrať aj celé slovo. Zvuk zachová rozpracované ťahy. Pri písaní spamäti sa prehratie počíta ako pomoc. V diktáte počuješ celé zadanie bez nápovedy po slabikách. Prehrávanie funguje len pri položkách, pre ktoré máš nahrávku.

Slovo píš po jednej slabike. Napríklad pri 아이 najprv využi celé políčko na 아. Po správnom zápise si vypočuješ 아 a plocha sa vyčistí. Do prázdneho políčka napíš 이. Potom zaznie 이 aj celé 아이. Automatické čítanie môžeš vypnúť v časti Nastavenia → Písanie.

V režime Spamäti nájdeš pri slovách z prvých desiatich lekcií aj prepis aktuálnej slabiky. Pri 아이 sa najprv zobrazí „a“ a potom „i“. Tlačidlom „Ukázať slabiku“ si môžeš odkryť jej zápis aj predlohu ťahov. Keď predlohu znova skryješ, tvoje ťahy zostanú na ploche. Aplikácia započíta tento pokus ako písanie s pomocou. V diktáte sa prepis nezobrazuje.

V lekciách 1 až 9 stačí poskladať známe slovo z prebratých slabík alebo písmen. V prvej lekcii čítaj 아 ako „a“ a 이 ako „i“. Spolu tvoria 아이 (dieťa). Celú vetu uvidíš až potom ako ukážku so slovenským prekladom. V 10. lekcii si objednáš nápoj s pomocou slovenských významov.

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

Aplikácia neodosiela rukopis, hlas ani študijné údaje. Vlastná hlasová ukážka sa prehráva z pamäte. Po odchode z cvičenia sa zahodí. História najviac 20 obrázkov rukopisu je voliteľná. Pokrok v IndexedDB je viazaný na konkrétny pôvod, prehliadač a profil. Pri zmazaní dát, odinštalovaní alebo uvoľňovaní miesta ho môžeš stratiť. Pred aktualizáciou alebo zmenou zariadenia použi Nastavenia → Exportovať pokrok. Import platnej zálohy po potvrdení nahrádza aktuálne údaje, nezlučuje ich. Schéma 2 načíta aj verziu 1 a doplní pozície v tréningu ťahov.

Zvuk ostáva oddelený. Importuj iba vlastné dôveryhodné balíky. IndexedDB nie je šifrovaný trezor. Iné weby na rovnakom pôvode majú spoločnú hranicu dôvery aj pri inej ceste. Pred nasadením posúď všetky ďalšie projekty pod rovnakou doménou. Nový service worker začne obsluhovať aplikáciu po stiahnutí celej verzie a zatvorení predošlých okien. Na aktualizáciu sa pripoj na internet a znovu otvor aplikáciu.

## Doplnkový súkromný zvuk

`npm run audio` vytvorí v ignorovanom priečinku `.local` deduplikovaný zoznam textov pre pilot. Ak v nadradenom priečinku existuje pôvodná kórejská ukážka Sori, vytvorí aj `Sori-ukazka.zip`. Skript nevolá ElevenLabs. Ukážka obsahuje iba jednu už existujúcu vetu. Použi Nastavenia → Zvukové balíky → Importovať balík ZIP a potom Počúvanie.

Balík ZIP obsahuje plochý zoznam súborov MP3 s jednoduchými názvami bez priečinkov a `manifest.json` v UTF-8. Príklad štruktúry pre budúci balík:

```json
{"version":1,"clips":[{"text":"물 주세요.","file":"water.mp3"}]}
```

Kľúčom je presný kórejský text vrátane medzier a interpunkcie. Podporované sú moderné písmená, slabiky, medzera, bodka, čiarka, výkričník a otáznik. Import kontroluje štruktúru, veľkosť a hlavičky, výslovnosť musí overiť človek. Ďalší import doplní nahrávky a nahradí rovnaké kľúče. Zvuk sa nezahrnie do exportu pokroku.

Pred generovaním vyžiadať presné schválenie nákladov a kreditov. Počas vývoja cez ElevenLabs MCP overiť aktuálny hlas Sori, cenu, podmienky a dostupnosť. Pripraviť jeden variant na schválený text a evidovať skutočnú spotrebu. Pri chybe najprv skontrolovať pôvodný beh. Žiadne automatické opakovanie. Pred importom rozlíšiť návrh, vygenerovaný zvuk, technickú kontrolu, jazykovú kontrolu a schválenie. Ostatné nahrávky a ich zálohy zostávajú mimo GitHubu.

## Overenie

```powershell
npm test
npm run build
npm run e2e
```

Lokálne testy používajú nainštalovaný Chrome. V CI používa Playwright Chromium. Test súkromnej ukážky sa bez lokálneho súboru preskočí. Automatické kontroly odlišujú syntetické pohyby prsta od reálneho pilotu. Vyskúšaj 7 až 14 dní na telefóne vrátane režimu lietadla a obnovy. Pri meraní presnosti oddelene zaznamenaj správne tvary a úmyselné zámeny. Cieľ je prijať aspoň 90 % čitateľných vzoriek a najviac 5 % jasných zámen. Tieto hranice zatiaľ neboli overené na rukopise študentov.

## Publikovanie

Nezverejňuj nadradený priečinok Aplikacie ani súbory v `.local`. Pred prvým vydaním over súhlas, obsah, licencie, používateľskú dostupnosť a voľný názov. V nastaveniach Pages nastav GitHub Actions. Až po schválení nastav premennú repozitára `PUBLISH_PAGES` na `true`. Po úspešných testoch na hlavnej vetve main sa nasadí výlučne overený priečinok dist. Balík nepoužíva žiadne API kľúče. Obnova predchádzajúceho vydania sa robí novým zostavením overenej verzie so zachovaním kompatibility dát.

## Obsah a zdroje

Dátové riadky v src obsahujú názov, dvojice kórejských výrazov a významov, otázku, preklad, odpoveď, preklad a vysvetlenie oddelené zvislicami. Druhá prijateľná odpoveď je v alternatives.ts. Identifikátory lekcií sú pozičné. Existujúce riadky nepresúvaj bez migrácie pokroku. Nové moduly pridávaj na koniec po desiatich. Pred vydaním skontroluj aj aktuálne očakávania testov.

Vysvetlenia, dialógy, predlohy ťahov a krajina sú vytvorené pre tento projekt. Referenčné zdroje pre odbornú revíziu zahŕňajú [Národný jazykový inštitút](https://www.korean.go.kr/hangeul/principle/001.html), [výslovnostné normy](https://www.korean.go.kr/front/page/pageView.do?page_id=P000097), [Korean Basic Dictionary](https://krdict.korean.go.kr/eng) a [Sejong](https://www.sejonghakdang.org/). Slovné druhy sú pracovné kategórie podľa použitia, nezávislá jazyková revízia je otvorená. Použité sú lokálne fonty Noto s licenciami priloženými v dist. Licencie vlastného obsahu a kódu zatiaľ neboli udelené. Absencia licencie pre súkromné audio neznamená povolenie na jeho ďalšiu distribúciu.
