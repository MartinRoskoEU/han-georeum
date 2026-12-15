# Audio and the Sori voice

[Instructions](../AGENTS.md) · [Language review](RESEARCH.md) · [Testing](TESTING.md)

## Approved distribution

Only `sori-elevenlabs.io.zip` is approved for public use. Its 103 synthetic Sori recordings from elevenlabs.io were made on the free plan for noncommercial pilot lessons. [index.html](../index.html) supplies `included-audio`. [tools/package.mjs](../tools/package.mjs) verifies SHA-256 and includes the archive offline. No account or manual pilot import is needed. Keep all other recordings, backups and working files outside Git.

## Optional private import

`npm run audio` uses `prompts` in [tools/audio.ts](../tools/audio.ts) to produce a deduplicated local pilot list under ignored `.local/`. If `.local/Sori-test-ko.mp3` exists it also packages that one existing sentence as `Sori-ukazka.zip`. It performs no synthesis or API calls. Compare the list with the ZIP and remove duplicates before preparing new material.

Use trusted packs only. Choose Nastavenia → Zvukové balíky → Importovať balík ZIP, then Počúvanie. Store simple MP3 filenames and UTF-8 `manifest.json` at the ZIP root without folders.

```json
{"version":1,"clips":[{"text":"물 주세요.","file":"water.mp3"}]}
```

Keys match Korean text exactly, including spaces and punctuation. Supported text includes modern letters, syllables, spaces, periods, commas, exclamation marks and question marks. [model.ts](../src/model.ts) checks structure, names, size, headers and unique keys. Imports add clips and replace matching keys. Progress exports omit audio.

## Diagnose unexpected playback

1. Record the lesson, screen, selected text and speaker tapped. `Discover` has separate word and selected-syllable controls. `Explain` uses `nameOf`.
2. Check the key, resolved file and actual playback. In [Audio.tsx](../src/Audio.tsx), `loadClip` prefers imports over bundled audio. Compare devices using a clean test profile without deleting the original.
3. For <span lang="ko">ㅁ</span> expect <span lang="ko">미음</span> as the name and demonstrate its sound in <span lang="ko">마</span> or <span lang="ko">무</span>. The name <span lang="ko">이응</span> is audible even though initial <span lang="ko">ㅇ</span> is silent. Compare <span lang="ko">오</span>, <span lang="ko">우</span>, <span lang="ko">모</span>, <span lang="ko">무</span>, <span lang="ko">오이</span> and <span lang="ko">우유</span> with a dictionary and a human listener. Correct routing alone cannot rule out a synthesis error.
4. `Sound` and `readWriting` share a player. A new request cancels the previous one. Test interruption, replay, speed, syllable changes and final whole-word playback. Keep answers hidden during dictation.
5. The optional `Recorder` supports local voice comparison. Release the microphone and temporary URL on exit. Never upload learner recordings.

## Before generating or replacing audio

**Without fresh approval the budget is 0 credits and €0.** The previous approval covers the pilot. An available balance grants no spending authority.

1. For a proposed batch, verify Sori – Warm, Clear & Trustworthy (ID `DlU3oDWG5pC5PBITbfga`), availability, model, [price](https://elevenlabs.io/pricing), multiplier and rights through the ElevenLabs integration and current terms. Present texts, character count, estimate and hard cap for explicit approval.
2. After approval generate one variant per approved text. Record model, actual consumption and outcome. Inspect the original run on failure. Never retry automatically.
3. Track proposal, generation, technical checks, language review and approval separately before import. Listen for clipped starts or endings, level, pauses and content.
4. Before distribution check [EU terms](https://elevenlabs.io/terms-of-use-eu), [voice library terms](https://elevenlabs.io/vla) and [publication rules](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform). Keep use noncommercial and retain `elevenlabs.io` in the name.
5. Inspect the manifest, MP3s, metadata, permissions and changed keys. Update the hash only after review. Keep build safeguards enabled and update clip counts in tests and documentation.
