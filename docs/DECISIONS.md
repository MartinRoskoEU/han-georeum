# Project decisions

[Instructions](../AGENTS.md) · [Open questions](ROADMAP.md)

Keep accepted decisions here so they survive a change of session. When replacing a decision, record the previous rule, reason for the change and impact on saved progress.

| Area | Agreement and rationale |
|---|---|
| Language | Use Slovak for UI, guidance and feedback. Teach standard Korean as used in South Korea. Romanization is temporary support. |
| First word | <span lang="ko">아이</span> lets a beginner write a meaningful word with three distinct letters. Learners can hear greetings before they can analyze every part. |
| Progression | Lessons adjust difficulty automatically. Free practice allows manual selection. Avoid jumping from two syllables to guessing unfamiliar sentences. |
| Writing | Use one pad per syllable and show position in the word. Advance at 80% by default or 90% by choice. Offer help during recall and hide spelling during dictation. |
| Playback | A word speaker plays the word. A selection speaker plays the selected syllable. After successful writing play the corresponding clip, then the whole multisyllable word at the end. Allow automatic playback to be disabled. |
| Distribution | The user approved a public GitHub Pages PWA with a QR code and later approved the pilot audio subject to its conditions. Only that pack supersedes the original private-import plan. |
| Data and costs | Prioritize finger writing on Android. Study works offline without login, paid hosting or remote AI. Transfer progress by backup. |
| Joint reviews | Review the actual screen together before changing it. |
| Updates · 2026-12-15 | The approved update workflow supersedes the earlier deferral. Download automatically, offer restart on Home and in Settings, and keep lessons uninterrupted. Provide manual checks and offline release history. |

## Maintaining Codex guidance

Keep stable rules and task routing in [AGENTS.md](../AGENTS.md), specialist details in topic guides and changing evidence in the [handoff](ROADMAP.md). Define observable checks and give the agent latitude in how to meet them. These conventions follow [Codex best practices](https://learn.chatgpt.com/guides/best-practices), [AGENTS.md discovery](https://learn.chatgpt.com/docs/agent-configuration/agents-md), [Astra prompting guidance](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra) and the [GPT-6.3 Astra guide](https://developers.openai.com/api/docs/guides/latest-model). The app has no model dependency.

Start a standalone session at the repository root. The original parent workspace has a local pointer to the project. Clones receive only committed repository files. Preserve decisions without copying chat transcripts or personal data.
