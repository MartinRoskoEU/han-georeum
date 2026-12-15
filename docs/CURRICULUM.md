# Curriculum and learning flow

[Instructions](../AGENTS.md) · [Research](RESEARCH.md) · [Handwriting](HANDWRITING.md)

The learner should read unfamiliar syllables, write words from memory and handle everyday situations in polite conversational <span lang="ko">해요체</span>. Start with a concrete meaning in Slovak. Explain a rule using a familiar word, then apply it in another situation.

## Content ownership

| Lessons | Focus | Data |
|---|---|---|
| 1–10 | Pilot, first words and basic shapes | [course.ts](../src/course.ts) · `rows`, `pilot`, `pilotReading` |
| 11–40 | Blocks, contrasts and finals | [blocks.ts](../src/blocks.ts) · `blocks`, `focusSets` |
| 41–70 | Pronunciation, introductions, food and shopping | [talk.ts](../src/talk.ts) |
| 71–100 | Routines, travel and relationships | [life.ts](../src/life.ts) |
| 101–120 | Tenses, plans and practical communication | [future.ts](../src/future.ts) |

[alternatives.ts](../src/alternatives.ts) indexes accepted alternative replies by row order and supplies extra entries for lessons 51–60. Lessons 11 onward are drafts. The 2026-12-15 inventory recorded 12 modules, 120 lessons, 814 distinct Korean entries in `vocab` and 30 `soundRules` items. Language quality requires separate review.

## Pilot learning goals

| Lesson | Anchor and Slovak meaning | What the learner should understand |
|---|---|---|
| 1 | <span lang="ko">아이</span> · dieťa | Initial <span lang="ko">ㅇ</span> is silent. <span lang="ko">아</span> and <span lang="ko">이</span> form two syllables using three distinct letters. |
| 2 | <span lang="ko">오이</span> · uhorka | The short stroke points up in <span lang="ko">ㅗ</span> and down in <span lang="ko">ㅜ</span>. Use <span lang="ko">우</span> for comparison. |
| 3 | <span lang="ko">우유</span> · mlieko | Compare <span lang="ko">우</span> with <span lang="ko">유</span> and <span lang="ko">오</span> with <span lang="ko">요</span>. |
| 4 | <span lang="ko">나무</span> · strom | Combine <span lang="ko">ㄴ</span> and <span lang="ko">ㅁ</span> with vowels. Distinguish the name <span lang="ko">미음</span> from the sound in <span lang="ko">무</span>. |
| 5 | <span lang="ko">엄마</span> · mama | Final <span lang="ko">ㅁ</span> in <span lang="ko">엄</span> and a new initial <span lang="ko">ㅁ</span> in <span lang="ko">마</span>. |
| 6 | <span lang="ko">가수</span> · spevák | Adjust proportions for vertical and horizontal vowels. |
| 7 | <span lang="ko">밥</span> · varená ryža, jedlo | Locate <span lang="ko">ㅂ</span> at the start and end of the block. |
| 8 | <span lang="ko">물</span> · voda | Recognize final <span lang="ko">ㄹ</span> and later the linked form <span lang="ko">물을</span> [<span lang="ko">무를</span>]. |
| 9 | <span lang="ko">개</span> · pes, <span lang="ko">게</span> · krab | Use meaning and spelling too. Sound alone may be insufficient. |
| 10 | Objednávka | Request familiar drinks with <span lang="ko">주세요</span>. |

## Edit a lesson

1. In `parse(line, i)` each row has seven pipe-separated fields in order — `title|entries|question|translation|reply|translation|note`. Separate Korean–Slovak entries with commas. Match the first entry to `focus`. Check the provisional part of speech from `wordClass`.
2. Pilot tuples contain `letters, focus, roman, path, why, contrast, explain`. Hyphenate romanization by syllable. Inspect `lessons[id - 1].path`. For the first 30 lessons the current parser prepends `letters` if any are missing from `path`, then removes duplicates in first-occurrence order.
3. Align `pilotQuestions` in [Learn.tsx](../src/Learn.tsx) with the first answer in `contrast`, examples in [Exercises.tsx](../src/Exercises.tsx) and [exact audio keys](AUDIO.md). Check meaning, spelling and sound against [language references](RESEARCH.md).
4. Preserve IDs and row order. Append new modules in groups of ten. Review `modules`, `replies`, numeric ranges, exams and fixed-count tests. [Migrate saved positions](ARCHITECTURE.md) if their meaning changes.

## From first encounter to review

`Study` moves through situation, word structure, strokes, whole word, discrimination, conversation and a short test. Step 7 means complete. In lessons 1–9, `GuidedReply` assembles familiar parts before revealing a translated sentence. `Conversation` varies the example, choice, writing and spoken reply with the support level. Independent exams have separate rules.

[model.ts](../src/model.ts) stores review keys as `index:content`. Preserve the mapping.

| Index | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| Skill | Meaning | Reading | Handwriting | Listening | Conversation | Pronunciation |

In `revise`, an error schedules another attempt in one minute. Help resets the interval to one day. Success advances one step and an easy answer advances two. Intervals are 1, 3, 7, 14, 30, 60 and 120 days. The default daily goal is 25 minutes.

Checkpoints sample five lessons and module exams sample ten. The Hangul exam combines 40 letters with selected syllables. [Assessment.tsx](../src/Assessment.tsx) sets project thresholds of 90% for independent writing, 80% for pronunciation rules, 85% for dictation and 80% for final conversations. Lesson completion alone does not establish mastery.
