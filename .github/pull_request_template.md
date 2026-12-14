<!--
Thanks for contributing to Relay! Write in English. Keep the title in the
same semantic format as the commits, e.g. "feat(desktop): run on Linux".
-->

## What and why

<!-- What changes for the people using Relay, and why it's needed. -->

Closes #

## How it was tested

<!-- Mark what you actually ran. Say which OS/desktop/version for each. -->

- [ ] Windows host → Windows viewer
- [ ] Cross-platform (e.g. Windows ↔ Linux, desktop ↔ Android)
- [ ] Sound on / off
- [ ] Mini player
- [ ] Other:

## Checklist

- [ ] Commits are semantic (`feat:`, `fix:`, `docs:`, `ci:`, `refactor:`, `test:`, `chore:`), each with a body explaining **why**.
- [ ] `npm run lint`, `npm run typecheck` and `npm test` pass.
- [ ] New or changed modules in `packages/core` have unit tests in this PR.
- [ ] `packages/core` imports nothing from `electron`, `node:*` or other desktop-only APIs.
- [ ] The UI decides what to show through `Platform.capabilities`, never by checking the platform directly.
- [ ] Platform-specific code lives behind its own module/adapter instead of `if (platform)` branches spread through shared code.
- [ ] No magic strings shared across layers: constants come from `packages/core`.
- [ ] UI text lives in the locale files, in both `en` and `pt-BR`.
- [ ] UI follows the design tokens and base components (no bare unstyled elements); works at ~360 px wide and with touch (44 px targets).
- [ ] New TS/TSX/MJS files start with the GPLv3 header.
- [ ] Code, comments and doc comments are in English and still match the code they describe.
- [ ] Windows behavior is unchanged, or the change is described above.
- [ ] README updated if users or contributors need to know about this.
