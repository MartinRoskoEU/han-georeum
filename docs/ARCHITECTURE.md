# Architecture and saved data

[Instructions](../AGENTS.md) · [Verification](TESTING.md)

This static React and TypeScript PWA runs under `/han-georeum/` on GitHub Pages. Vite bundles dependencies and uses relative paths. Resolve new assets relative to the app root so they also work under that subpath.

## Trace a learner action

1. [index.html](../index.html) sets language, security policy, manifest and bundled audio location. In [main.tsx](../src/main.tsx), `boot` opens the database and validates progress. Preserve the original record if restore fails.
2. [model.ts](../src/model.ts) provides `fresh`, `restore`, `save` and the audio inventory. If the bundled pack fails to load, the app can continue with available data.
3. `App` owns navigation, browser history and progress. Through [context.ts](../src/context.ts), `go` changes screens, `record` updates a review card and `update` merges partial changes into current state and persists them.
4. [course.ts](../src/course.ts) builds lessons from local data. [Learn.tsx](../src/Learn.tsx) manages steps. Completion waits for the write to finish. A warning indicates a save failure.

## Storage boundaries

| Location | Contents | Lifetime and compatibility |
|---|---|---|
| IndexedDB `han-georeum-1`, database version 1, `progress/main` | `Progress` format 3, settings, steps, scores, cards and optional history | `restore` adds `paths` for JSON v1 and remaps v2 positions by character in lessons 2 and 8. Database and JSON versions evolve independently. |
| Same store, `before-migration` | Most recent original progress record before a schema upgrade | `loadProgress` validates first and writes the local safety copy and migrated record in one transaction. This copy shares the lifetime of the browser profile. |
| Same database, `audio` | Imported clips keyed by exact text | Imports override bundled audio. Progress exports omit clips. |
| Cache Storage | Static files and approved ZIP | Activation removes older caches with the `han-georeum-static-` prefix. |
| Page memory | Active player, current strokes and position within an exercise | Reloading may discard an unfinished stroke. |

Offer export before import. Confirmed import replaces progress. Devices, profiles and origins do not synchronize. IndexedDB is not an encrypted vault. Other projects on the same GitHub Pages origin can access shared storage even under different paths. Review projects on the domain before deploying.

## Check a migration

1. Compare old and new lesson IDs, parsed paths and [skill keys](CURRICULUM.md). `steps`, `paths` and `writingModes` use lesson IDs. `Path` reads `l.path[at]` with a zero-based position.
2. Use synthetic old-format fixtures covering both a reordered path where a valid index changes meaning and a shortened path where the index fails validation. See the [lesson 2 example](ROADMAP.md).
3. Test the migration through `restore`, save, restart and resume. Assert the intended character, mode and step as well as completed lessons, review history and settings. Check that invalid imports leave existing progress intact.

## Build and update

[tools/package.mjs](../tools/package.mjs) adds icons and font licenses, validates allowed outputs and the audio hash, then builds a content-based version and file list for [tools/sw.js](../tools/sw.js). Change inputs and rebuild rather than editing generated `dist`.

[Updates.tsx](../src/Updates.tsx) registers the production worker and checks at launch, on reconnect and on returning to a visible tab after an hour. Settings also supports a manual check. Local storage holds only the last successful check time and app version for these notifications. A successful boot after a version change or migration shows a short confirmation.

Installation precaches assets in batches. The worker verifies the cached Sori ZIP by SHA-256 before copying it into the new cache. If unavailable or mismatched it fetches and verifies the archive. Failed installation discards the incomplete cache. Navigations use cached `index.html`. “Pripravené aj bez internetu” indicates an active worker, which can still be the previous release.

The installed waiting worker supplies release notes over a message channel. Deferring hides the Home card for that worker in the current page. Settings retains the action. Closing all windows allows normal activation. Explicit activation checks other app windows, waits for saves and compares stored progress with the last saved snapshot before writing. A conflicting snapshot or failed write blocks activation. Only the requesting page reloads on takeover. Never force a reload during practice.
