# Verification and public releases

[Instructions](../AGENTS.md) · [Local setup](../README.md) · [Storage](ARCHITECTURE.md)

Run commands at the `han-georeum` root. CI uses Node.js 24. Install with `npm ci --ignore-scripts` on a clean clone. See [npm scripts](../package.json).

## Select checks by risk

| Change | Minimum relevant evidence |
|---|---|
| Documentation only | Check local links, exact filename case, scripts and referenced symbols. Review staged, unstaged and untracked documents. |
| Hangul, course or progress | Run `npm test`. [Vitest](../src/core.test.ts) covers round trips for 11,172 syllables, shapes, content and restore. For changed saved positions add an [old-backup regression](ARCHITECTURE.md). |
| Components or styles | Build, run targeted Playwright scenarios and inspect narrow layouts, copy and touch controls. |
| Audio, offline behavior, persisted data or release | Run the full sequence below with a fresh build. Check a clean profile and a returning learner with a backup. |

## Full local sequence

```powershell
npm test
npm run build
npm run e2e
```

Build before browser tests. [Playwright](../playwright.config.ts) starts its own preview on port 4188, using installed Chrome locally and Chromium in CI. Its 390 × 844 touch viewport simulates a phone. The private import test skips when the local sample is absent.

List scenarios with `npm run e2e -- --list`. Check [current titles](../tests/app.spec.ts) before filtering. For the first two lessons use `npm run e2e -- --grep "celá prvá|druhá lekcia"` and confirm both scenarios ran.

## Update regression

Run `npm run e2e -- tests/updates.spec.ts` after a fresh build. The [isolated server](../tests/updates.spec.ts) serves two revisions of the current update protocol and a broken download. Check deferred activation during lessons, multiple windows, conflicting saves, failed writes, migration safety copy, offline restart, playback and reuse of the unchanged ZIP. Also test the actual previous release when changing worker behavior. Version 0.1.0 must finish downloading and close all windows before the new interface can appear.

## Android checks

1. Start lesson 1 in a fresh profile. Fully close and reopen a lesson in progress. Try 360 and 390 px widths, rotation, dark mode and large text.
2. Draw on the pad, scroll outside it, undo a stroke, hide the model and play audio. Try a correct character and a confusable one. Check for controls obscured by bottom navigation. Follow the [handwriting trial](HANDWRITING.md).
3. Wait for “Pripravené aj bez internetu”. In airplane mode reopen the app, play Sori and complete a lesson. Missing audio must never earn a successful result.
4. Export a test profile. Reject a corrupt backup without losing state. Restore a valid backup and compare name, completed lessons, current step, review cards and settings.
5. Upgrade from an older version and verify retained data. Never clear a real learner’s storage for testing. Record version, device, steps, expected and observed behavior without personal data.

## Release only when authorized

[GitHub Actions](../.github/workflows/pages.yml) runs on pushes to `main`, pull requests and manual dispatch. Deployment requires a successful build job, `main`, a non-PR event and `PUBLISH_PAGES=true`. Only `dist` deploys to Pages. The source repository is also public.

- Before publishing a release, bump the semantic version in `package.json` and `package-lock.json`. Prepend the matching version, ISO date and Slovak notes to [releases.json](../src/releases.json). Packaging rejects mismatched app and release versions. Check progress compatibility before rollback because 0.1.0 cannot read format 3.
- Before pushing, inspect `git diff --cached --stat` and the staged diff for scope, private files, licenses and [approved audio](AUDIO.md).
- Verify the exact commit and both `build` and `deploy` jobs in [Actions](https://github.com/MartinRoskoEU/han-georeum/actions). Check the [public URL](https://martinroskoeu.github.io/han-georeum/) against the [QR code](../han-georeum-qr.png) and test disconnected playback.
- Before a rollback, verify compatibility with newer saved data. Prepare a corrective commit and rebuild the verified version.
