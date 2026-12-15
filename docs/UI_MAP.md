# Screen map

[Instructions](../AGENTS.md) · [Review queue](ROADMAP.md)

Follow `page` in [main.tsx](../src/main.tsx). [context.ts](../src/context.ts) defines `Page` and `Options`. For new screens check Back, history, main content width and reload behavior. Shared styles live in [style.css](../src/style.css).

| Slovak screen | Entry points | What to check |
|---|---|---|
| Domov | `Home`, `Week` in main.tsx and [Scene.tsx](../src/Scene.tsx) | First visit, partial lesson, completion, daily goal and return from practice |
| Kurz | `Course` in [Learn.tsx](../src/Learn.tsx) | Expand modules, select lessons, identify draft content and open exams |
| Lekcia | `Study`, `Discover`, `Path`, `WriteWord`, `Words` in Learn.tsx | Translation before testing, syllable selection, correct playback and step transitions |
| Písanie | `Writing`, `Pad`, `Diagram` in [Writing.tsx](../src/Writing.tsx) | Free practice, large pad, paper mode and hints |
| Laboratórium | `Lab`, `Explain` in Writing.tsx | Initial, vowel, final, example and transition to writing |
| Slovník | `Library` in [Library.tsx](../src/Library.tsx) | Slová, Gramatika, Výslovnosť and Rozhovory tabs. Search in Hangul and Slovak without accents |
| Rozhovor | `Dialogue`, `GuidedReply`, `Conversation` in [Exercises.tsx](../src/Exercises.tsx), [Cafe.tsx](../src/Cafe.tsx) for `cafe` | Lesson-specific help, correction and branching orders |
| Opakovanie | `Review` in Learn.tsx | Due dates, empty queue and optional practice |
| Počúvanie | `Review` with `listen`, [Audio.tsx](../src/Audio.tsx) | Queue from all available keys, slower playback, replay and missing audio |
| Skúška | `Exam`, `Written`, `makeExam` in Learn.tsx and [Assessment.tsx](../src/Assessment.tsx) | Prerequisites, scores and dictation availability |
| Pokrok | `Stats` in Library.tsx | Journal, results, handwriting history and distinction between completion and mastery |
| Nastavenia | `Settings` in Library.tsx and [UpdatePanel](../src/Updates.tsx) in main.tsx | Font, appearance, handedness, threshold, sound, import, export, manual update and offline history |
| Domov · update card | `UpdatePanel` in Updates.tsx | Installed update, defer, return through Settings, save failures and one-time confirmation |

## Joint review

Show the actual mobile-width screen and describe the learner’s first expected action. Try it with a fresh profile and a lesson in progress. Record the route, expectation and observation. Present proposals separately. After an agreed change, repeat the same scenario including Back.

Preserve the light paper, dark ink, jade controls and red seal. Check Hangul legibility, dark mode, enlarged text, reduced motion, bottom navigation and accessible icon names. The project targets 48 × 48 CSS px touch areas. Full WCAG compliance remains unverified.
