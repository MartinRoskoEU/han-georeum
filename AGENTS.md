# <span lang="ko">한 걸음</span> · Codex instructions

This offline Android app teaches standard Korean as used in South Korea. The learner is a Slovak-speaking adult beginner who practices handwriting with a finger.

- Communicate with the user in Slovak. Keep the UI, feedback and learner instructions in simple Slovak. Write technical documentation in English. Preserve Korean text and exact audio keys. Mark Korean examples in rendered content with `lang="ko"`.
- Work from the `han-georeum` root containing `package.json` and its own `.git`. Check `git status -sb`, relevant staged and unstaged diffs, and relevant untracked files. Preserve unrelated work.
- When resuming, read the [handoff](docs/ROADMAP.md) and verify it against the checkout. For a specific task, start with the matching guide and the functions it names.

## Find the relevant code

| Task | Guide | Start here |
|---|---|---|
| Screens, navigation, mobile review | [UI map](docs/UI_MAP.md) | `src/main.tsx`, `src/style.css` |
| Lessons, dialogue, review cards | [Curriculum](docs/CURRICULUM.md) | `src/course.ts`, `src/Learn.tsx` |
| Language and evidence | [Research](docs/RESEARCH.md) | Check the specific word, context and pronunciation |
| Strokes, scoring, dictation | [Handwriting](docs/HANDWRITING.md) | `src/hangul.ts`, `src/Writing.tsx` |
| Playback, Sori, licensing | [Audio](docs/AUDIO.md) | `src/Audio.tsx`, `tools/audio.ts` |
| State, backups, offline updates | [Architecture](docs/ARCHITECTURE.md) | `src/model.ts`, `tools/sw.js` |
| Validation and release | [Testing](docs/TESTING.md) | `package.json`, `tests/app.spec.ts` |
| Reasons for existing behavior | [Decisions](docs/DECISIONS.md) | Check the agreement before changing it |

## Preserve these constraints

- Teach new material before testing it. Guide the learner one step at a time. Distinguish letter names, sounds, syllables and word meanings.
- Keep lessons usable offline. No backend, remote fonts, analytics or AI during study.
- Treat lesson order, path positions and skill indices as saved data. When changing their meaning, migrate existing progress and test an older backup through resume.
- Keep `.local/`, backups, keys and private audio out of Git and public builds. Only the [approved pilot archive](docs/AUDIO.md) may ship. Additional credits or payments require separate approval.
- A push to `main` can publish publicly. Keep local edits, commits, pushes and verified deployments distinct.

## Finish the task

Use Node.js 24 and `npm ci --ignore-scripts` on a clean clone. Select checks from the [test matrix](docs/TESTING.md). For full verification run `npm test`, `npm run build`, then `npm run e2e`.

Review the final diff and new files. Update the affected guide when behavior changes and the handoff for unfinished work. Report what changed, checks run, failures or skipped checks and remaining uncertainty. Automated checks cannot establish natural Korean or comfortable handwriting on a real phone.
