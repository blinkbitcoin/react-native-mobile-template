<div align="center">

# React Native Mobile Template

The starting point for a new React Native app: an Expo project with the
signing, the pipelines, the emulators and the store submissions already
working.

[![Unit](https://raw.githubusercontent.com/blinkbitcoin/react-native-mobile-template/gh-pages/badges/main/unit.svg)](https://github.com/blinkbitcoin/react-native-mobile-template/actions/workflows/ci.yml)
[![E2E](https://raw.githubusercontent.com/blinkbitcoin/react-native-mobile-template/gh-pages/badges/main/e2e.svg)](https://github.com/blinkbitcoin/react-native-mobile-template/actions/workflows/ci.yml)
[![Coverage](https://raw.githubusercontent.com/blinkbitcoin/react-native-mobile-template/gh-pages/badges/main/coverage.svg)](https://github.com/blinkbitcoin/react-native-mobile-template/actions/workflows/ci.yml)
[![Security](https://raw.githubusercontent.com/blinkbitcoin/react-native-mobile-template/gh-pages/badges/main/security.svg)](https://github.com/blinkbitcoin/react-native-mobile-template/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue)](LICENSE)

<sub>Badges are per branch — these are `main`'s. See <a href="docs/ci.md#badges">CI</a>.</sub>

</div>

---

<p align="center">
  <img src="docs/assets/readme-hero.svg" alt="Press Use this template and run make init to get an Expo and TypeScript app that runs on day one, with a themed component kit, GraphQL, i18n and one mock API for Jest and E2E. Every push runs Checks, Unit and device E2E through shared-workflows, pinned to one commit. A merge to main opens a release PR, then ships signed, verified builds to TestFlight and Google Play." width="960">
</p>

Every React Native project pays the same tax before it ships anything. Signing
that only fails on a Tuesday. An emulator that hangs in CI and nowhere else.
The eleventh linter. A release nobody remembers the order of. Months of it,
and none of it is the app itself.

That tax is paid here once. Press **Use this template**, run `make init`, and
the result is an app that builds, tests itself on real devices, and ships to
both stores from a merged pull request.

```mermaid
flowchart LR
  push[push] --> checks[Checks] --> unit[Unit] --> e2e[E2E on device]
  checks --> sec[Security scans]
  e2e --> merge[merge to main]
  merge --> relpr[Release PR] --> build[Signed builds] --> stores[TestFlight and Play]
```

**Where to start.** Three ways through this repository:

- **Starting a new app** — [Getting started](#getting-started) to run it, then
  [Using this template](#using-this-template) for what `make init` rewrites and
  [local-dev.md](docs/local-dev.md) for the long version.
- **Working in the app** — [What is in here](#what-is-in-here) maps every
  directory, [architecture.md](docs/architecture.md) covers data flow,
  providers and env, [quality.md](docs/quality.md) says which linter owns
  which rule.
- **Shipping it** — [The pipelines](#the-pipelines) lists every workflow and
  job, [release-runbook.md](docs/release-runbook.md) is what this app sets for a
  release (the procedure itself is in
  [shared-workflows](https://github.com/blinkbitcoin/shared-workflows/blob/main/docs/release-runbook.md)),
  [store-accounts.md](docs/store-accounts.md) is the accounts and credentials.

## Getting started

```sh
make setup                   # blank machine → ready: toolchain, deps, Maestro, Android SDK + emulator, iOS
make doctor                  # verify it (one line per tool)
make dev-api                 # terminal 1: GraphQL mock API
make dev                     # terminal 2: Metro for the dev client
make dev-ios                 # or: make dev-android
```

`make setup` is idempotent (re-run it when the toolchain misbehaves) and asks
before accepting the Android SDK licences; `ARGS=--yes` agrees up front, for CI.
The pitfalls it guards against, symptom by symptom, are in
[`.claude/skills/native-setup`](.claude/skills/native-setup/SKILL.md).

`make check && make test-unit` runs every gate CI runs. `make help` lists the
rest, grouped by prefix: `check-` gates, `test-` tests, `build-` artifacts,
`dev-` the app locally, `gen-` generated files, `fix-` rewrites in place,
`verify-` inspects a build.

> If a command is not in the Makefile, CI does not know how to run it either.
> That is the rule the whole repo is built on, and `make ci` runs the whole of
> CI locally.

<!-- init:usage-start -->
## Using this template

Press "Use this template" on GitHub, then run `make init`: it renames the
project, optionally drops the web target, and deletes itself. The full walkthrough
— what it asks, what it rewrites and what to do afterwards — is in
[docs/template-usage.md](docs/template-usage.md).
<!-- init:usage-end -->

## The opinions

#### `ios/` and `android/` are build output

Continuous Native Generation. Native config is a TypeScript plugin, not a diff
someone applied to an Xcode project two years ago and cannot explain.
`make prebuild` regenerates both. Neither is committed.

#### CI is a dependency, not a directory

The workflows live in
[`blinkbitcoin/shared-workflows`](https://github.com/blinkbitcoin/shared-workflows),
and so do the programs, presets and store lanes they run: the
`@blinkbitcoin/app-tooling` package, installed from the same commit. Both are
pinned here to one commit that Dependabot moves. What is left in this repo is
twelve short files naming which ones to run, and the settings that are this
app's own. A fix to the Android emulator boot lands once, for every app in the
family.

#### Every gate is a `make` target

CI runs `make`. So a red build is reproducible from the job name, and a new
gate is one Makefile line instead of a YAML negotiation.

#### The release path runs without store credentials

Builds go unsigned. Signing switches on with a repo variable, uploading with
another. A release can be watched end to end before the store accounts exist.

## What is in here

| Path                | Responsibility                                                                           |
| ------------------- | ---------------------------------------------------------------------------------------- |
| `src/app/`          | expo-router routes. A file here is a screen; nothing else is                             |
| `src/components/`   | The themed component kit, each with its own test                                         |
| `src/features/`     | Feature modules — the screens' actual logic, kept out of the route files                 |
| `src/graphql/`      | Queries and mutations, plus the typed documents codegen writes from them                 |
| `src/config/`       | `zod`-parsed `EXPO_PUBLIC_*` env. Nothing reads `process.env` directly                   |
| `src/i18n/`         | Lingui setup and the `en` and `es` catalogs                                              |
| `src/theme/`        | Design tokens, colours and typography                                                    |
| `src/lib/`          | Shared helpers that belong to no single feature                                          |
| `src/services/`     | The Apollo client and its retry, auth and error links                                    |
| `modules/`          | A local Expo native module (`hello-native`) — the worked example of native code          |
| `plugins/`          | Config plugins. `with-build-stamp.ts` shows the pattern: native config as TypeScript     |
| `fastlane/`         | A `Fastfile` that imports the shared lanes, store metadata, `Matchfile` for signing      |
| `scripts/`          | `init`, the E2E wrappers and this repo's own guard tests; the gates run from the package |
| `mocks/`            | The GraphQL mock API — one schema, served to Jest via MSW and to E2E as a server         |
| `.maestro/`, `e2e/` | Maestro flows for device E2E, Playwright specs for web                                   |
| `assets/`           | Icons, splash screens and fonts                                                          |
| `certs/`            | The public OTA code-signing certificate. Never a private key                             |
| `docs/`             | Thirteen pages, indexed by question in [docs/README.md](docs/README.md)                  |
| `.claude/`          | The `native-setup` skill, and the settings that enable the shared `store-release` plugin |

Not in here, deliberately: `ios/` and `android/`. They are generated.

## The pipelines

Twelve workflow files. Each is a thin caller —
[`shared-workflows`](https://github.com/blinkbitcoin/shared-workflows)
holds what they actually do. Job names are what the Actions graph shows.

**CI** — on a pull request and on `main`

| Workflow           | Jobs                                                  | Fires on                                                                                                                                                              |
| ------------------ | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ci.yml`           | `Checks`<br>`Unit`<br>`E2E`<br>`Security`<br>`Badges` | Push, PR, dispatch. Each job gates the next, so a failed unit run never reaches E2E;<br>E2E skips a change it cannot affect; `Security` runs the scanners beside them |
| `ci-codeql.yml`    | `Analyze`                                             | Push, PR, weekly. Informational, never a required check                                                                                                               |
| `ci-web.yml`       | `Web`                                                 | PR and release — the web export and Playwright suite, skipped on a PR it cannot affect                                                                                |
| `ci-pr-title.yml`  | `Title`                                               | Conventional Commits on the PR title                                                                                                                                  |
| `ci-pr-closed.yml` | `Cleanup`                                             | Cancels the closed PR's runs, drops its badges                                                                                                                        |

**CD** — on a merge, a release, or a deliberate dispatch

| Workflow               | Jobs                                                                                                                                                                                                                                                                                                                                                       | Fires on                                                                                                                                                                                    |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cd-release.yml`       | `Release`<br>`Store notes`                                                                                                                                                                                                                                                                                                                                 | Push to `main`. Maintains the version PR and drafts the store notes into it; dispatches beta and web at a cut release                                                                       |
| `cd-internal.yml`      | `Internal / Prepare`<br>`Internal / Build iOS`<br>`Internal / Build Android`<br>`Internal / Upload iOS`<br>`Internal / Upload Android`<br>`Internal / Upload Huawei`<br>`Internal / Pre-release`<br>`Internal / OTA`                                                                                                                                       | Push to `main`, once CI is green for that sha. TestFlight, the Play internal track<br>and, when it is on, Huawei AppGallery                                                                 |
| `cd-beta.yml`          | `Beta / Prepare`<br>`Beta / Promote iOS`<br>`Beta / Promote Android`<br>`Beta / Promote Huawei`<br>`Beta / Release`<br>`Beta / Attach store notes`<br>`Beta / OTA`                                                                                                                                                                                         | Dispatched by `cd-release.yml` at the tag. Promotes the internal build rather than rebuilding                                                                                               |
| `cd-production.yml`    | `Production / Prepare`<br>`Production / Security`<br>`Production / Release iOS`<br>`Production / Release Android`<br>`Production / Release Huawei`<br>`Production / Phased iOS`<br>`Production / Rollout Android`<br>`Production / Halt Android`<br>`Production / Release`<br>`Production / Attach stage note`<br>`Production / OTA`<br>`Production / Web` | Dispatch only, carrying the action: `release`, `rollout`, `halt`, `resume` or `complete`.<br>`Security` checks the release's binaries first; phased release and staged rollout, with a halt |
| `cd-store-listing.yml` | `Store listing`                                                                                                                                                                                                                                                                                                                                            | Dispatch. Pushes the store text and screenshots in `fastlane/` to the consoles, or pulls what they hold                                                                                     |
| `cd-beta-retry.yml`    | `Retry Beta`                                                                                                                                                                                                                                                                                                                                               | A failed beta run. Retries it without a human                                                                                                                                               |
| `cd-ota-hotfix.yml`    | `Publish`                                                                                                                                                                                                                                                                                                                                                  | Dispatch. Ships JS without a store round trip, gated on the native fingerprint                                                                                                              |

## Shipping

Merge a pull request and release-please opens the version PR. Merge that, and
the tag, the signed builds, the artifact verification, the GitHub release and
the TestFlight and Play submissions all happen without anyone typing a command.
Beta promotion and the staged production rollout are one dispatch each, and a
bad rollout is halted the same way.

[**Release runbook**](docs/release-runbook.md) holds what this app sets for the
path, and links the shared runbook for the six steps and how to rehearse them.
[**Store accounts**](docs/store-accounts.md) covers getting the
accounts and credentials in the first place — Apple, Google, Huawei, Samsung.
In Claude Code, the `store-release` plugin from shared-workflows, which
`.claude/settings.json` enables, walks through the same setup step by step.

## Documentation

[docs/README.md](docs/README.md) says which page answers which question. Two to
start with: [**local-dev**](docs/local-dev.md) to get the app running,
[**architecture**](docs/architecture.md) for how it is laid out. `AGENTS.md` is
the rules-of-the-road file, for humans and coding agents alike.

## Licence

MIT — see [LICENSE](LICENSE).
