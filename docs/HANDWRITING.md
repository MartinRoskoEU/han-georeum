# Handwriting and scoring

[Instructions](../AGENTS.md) · [Testing](TESTING.md)

## Locate the fault

| Symptom | Trace |
|---|---|
| Wrong prompt | `pilot` and `parse` in [course.ts](../src/course.ts), then `Path` and `WriteWord` in [Learn.tsx](../src/Learn.tsx) |
| Wrong model | `layout` in [hangul.ts](../src/hangul.ts), then `Diagram` in [Writing.tsx](../src/Writing.tsx). Compare with an independent model because display and scoring share points. |
| Lost touch | Inspect `Pad`, event handlers and pad styles. Use coordinates local to the current canvas size. Allow scrolling outside the pad. |
| False acceptance or rejection | Trace `finish`, `check`, `grade` and `next`. For failures after playback also inspect `readWriting` in [Audio.tsx](../src/Audio.tsx). |

## Teaching form of <span lang="ko">ㅎ</span>

The icon, text and writing model share a short horizontal stroke, a longer one below it and a circle. Keep the existing stroke order and scoring. [Writing.tsx](../src/Writing.tsx) shows the vertical-cap print variant only inside the optional comparison in free practice and letter explanations. Both examples use the same Unicode letter.

[Georeum Study](../src/georeum-study.woff2) is a renamed subset of Noto Sans KR Regular under the [SIL Open Font License](../src/georeum-study-OFL.txt). Only the cap changes in 1,725 glyphs covering the standalone letter, its two final clusters and modern precomposed syllables with initial or final <span lang="ko">ㅎ</span>. The build bundles the font and includes the shared license in `OFL-kr.txt`. Keep it ahead of Noto Sans KR in [style.css](../src/style.css), including the brand. Keep audio keys and stored text unchanged.

The checked-in font requires no Python at build time. To regenerate from the locked Fontsource 5.3.2 package, run `python tools/study_font.py` with fontTools and Brotli. The [generator](../tools/study_font.py) checks cap counts and coverage. After a font upgrade inspect the icon and title, the alphabet, <span lang="ko">한</span>, <span lang="ko">히읗</span> and <span lang="ko">괜찮아</span> at phone sizes and run the [offline regression](../tests/hieut.spec.ts).

## Learning sequence

Modes 0–5 cover observation, guided tracing, tracing, copying, recall and dictation. Observation shows the model. Lessons alternate the two tracing modes for each character, then move to whole-word copying, recall and dictation when a recording exists. Free practice allows manual selection.

Use one pad per syllable. For <span lang="ko">아이</span> write <span lang="ko">아</span> first and <span lang="ko">이</span> second. Recall offers romanization and optional reveal. Help affects scoring. Dictation plays the whole word while keeping the spelling hidden. Always support paper practice with self-assessment.

## Interpret the score

`split` and `assemble` cover 19 × 21 × 28 combinations including an empty final. `layout` uses coordinates from 0 to 100. `sample` defaults to 28 points per stroke. `grade` measures geometric similarity to the expected character. It cannot transcribe arbitrary handwriting.

| Component | Tracing | Copying and later modes |
|---|---:|---:|
| Shape | 35 | 42 |
| Position | 25 | 32 |
| Order | 15 | 8 |
| Direction | 15 | 8 |
| Base for correct stroke count | 10 | 10 |

A wrong stroke count scores zero. A large deviation can cap the score at 59. For selected confusable vowels, comparison with the opposite template can return 30. Automatic progression defaults to 80%, optionally 90%. Keep individual stroke and character checks separate from [exam thresholds](CURRICULUM.md).

## Android trial

Try slow and fast writing, finger drift, interrupted touch, resizing, undo and left-handed use. For <span lang="ko">ㅗ</span> start with a short vertical stroke and draw the horizontal below it. For <span lang="ko">ㅜ</span> start horizontally and draw down from the middle. Include <span lang="ko">오</span> and <span lang="ko">우</span> with the initial circle.

During the 7–14 day trial, report device, mode and sample size for each group.

| Measure | Working target |
|---|---|
| Accepted legible attempts / all legible attempts | At least 90% |
| Accepted deliberate substitutions / all deliberate substitutions | At most 5% |

Synthetic strokes cannot establish these rates. Optional history retains up to 20 images and can appear in a personal backup.
