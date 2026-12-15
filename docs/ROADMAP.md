# Handoff and next review

[Instructions](../AGENTS.md) · [Screen map](UI_MAP.md) · [Decisions](DECISIONS.md)

## 2026-12-15 · Local version 0.2.0

**Next step** — After an authorized release, verify the first upgrade on Android. Export progress first, let the old app download the new worker online, close all windows, allow activation, then check version, resume and playback offline. Public deployment remains unverified for 0.2.0.

**Local work** — Update checks, optional restart, release history and progress migration are implemented. The checkout also includes earlier lesson, audio-tool, test and documentation edits. Recheck `git status -sb` and preserve existing changes.

**Migration** — Comparison with `1503b85` found changed paths only in lessons 2 and 8. Format 3 maps old positions by character. For example, lesson 2 index 1 ( <span lang="ko">ㅜ</span> ) becomes index 2. Unpublished local builds that already used the new order with format 2 cannot be distinguished from older backups. Check those positions manually.

**Evidence** — 9 unit tests, production build and 15 Playwright scenarios passed locally. A separate local Chrome upgrade from [1503b85](https://github.com/MartinRoskoEU/han-georeum/commit/1503b85) retained name, active lesson and 103 clips offline without downloading the ZIP again. Immediate reopening can race activation. Check [deployments](https://github.com/MartinRoskoEU/han-georeum/actions) before assuming a phone runs the checkout.

Earlier Android use exposed confusion about <span lang="ko">오</span> versus <span lang="ko">우</span> and the name of <span lang="ko">ㅁ</span>. Independent audio review remains open.

## Home questions awaiting a decision

Resume joint review by showing the current 390 px layout for a clean profile and a partially completed first lesson. Explain each button before discussing proposals. Other layout changes await agreement.

1. Should the lesson card show the word, Slovak meaning, speaker and current step? Check the greeting and primary button destination after completion.
2. What should Opakovanie do before the first answer? Should Počúvanie initially use only studied words? It currently draws from all available keys.
3. Where should the daily goal appear? In [main.tsx](../src/main.tsx), `p.goal` represents minutes and also limits task counts. Review the two units separately.
4. Should Môj hangul show 24 basic letters or gradually include all 40? Does handwriting-card highlighting match the learner’s understanding of mastery?

## Review queue

- [ ] Check Kurz and resume after a full restart. Distinguish lesson 1 with <span lang="ko">아이</span> from lesson 10 in progress with <span lang="ko">커피</span>.
- [ ] Review the situation and word breakdown for clear romanization, new letters and audio selection.
- [ ] Check handwriting, dictation, pronunciation and listening. [Review all 103 clips](AUDIO.md).
- [ ] Review conversations, exams, spaced review, dictionary, statistics and settings.
- [ ] Walk through each pilot lesson. Run a 7–14 day Android trial measuring accepted substitutions, rejected legible writing and recall after a break.
- [ ] Review draft lessons 11–120 by module, including natural dialogue and politeness. Row counts alone cannot establish planned coverage or proficiency.
- [ ] Verify the new update card and offline history on a real Android device with the next release after 0.2.0.

At handoff, replace the dated summary with current evidence, open risk and one next action. Move lasting agreements to [Decisions](DECISIONS.md).
