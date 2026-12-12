# Local development

## Setting up a machine

```sh
make setup                 # asks before accepting the Android SDK licences
make setup ARGS="--yes"    # agrees up front (CI, or when you already have)
```

`make setup` takes a Mac with [mise](https://mise.jdx.dev) to one that passes
`make doctor` and runs both platforms and both E2E suites; on Linux it sets up
Android only. On a blank machine install mise first (`brew install mise`, or
`curl https://mise.run | sh`), then `mise trust && mise install`. The steps
are the shared tooling's scripts (`setup/` in `@blinkbitcoin/app-tooling`), so
each target runs `make install` first to put them in `node_modules`. Each is
idempotent, so re-running any of them on a ready machine changes nothing:

| Target                 | What it does                                                                                                          |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `make setup-toolchain` | `mise trust` + `mise install`, watchman (macOS), then `make install`                                                  |
| `make setup-maestro`   | Maestro at the version the shared tooling pins (`lib/versions.sh`), into `~/.maestro`, without editing shell profiles |
| `make setup-android`   | SDK command-line tools, React Native's SDK pins, AGP's fallback packages, the `Pixel_10_API_36` emulator              |
| `make setup-ios`       | Checks Xcode (selected, first launch, licence), installs the iOS runtime and CocoaPods                                |

`make setup-android` records `ANDROID_HOME` in `.env.local`, and `.mise.toml`
derives the SDK's `platform-tools`, `emulator` and `cmdline-tools` directories
(and `~/.maestro/bin`) on `PATH` from it, so nothing goes into your shell
profile. An `ANDROID_HOME` you set yourself (a CI runner's own SDK) wins over
the recorded one. `ARGS=--boot` also starts the emulator (headless under `CI`)
and a simulator.

Selecting Xcode, its first-launch step and its licence need an admin password,
so the script stops and prints the exact `sudo` command rather than running it.
The pitfalls behind each step, and the fixes for E2E and build failures, are in
[`.claude/skills/native-setup/SKILL.md`](../.claude/skills/native-setup/SKILL.md).
The scripts are tested against fakes in shared-workflows, one bats file each.

## Toolchain

`make setup-toolchain` does the following for you; it is here so you know what
it is doing.

Tool versions live in `.mise.toml` and are installed with
[mise](https://mise.jdx.dev):

```sh
mise trust && mise install
```

`mise trust` is needed once per clone: mise refuses to read a `.mise.toml` it
has not been told to trust.

| Tool     | Pinned to  | Needed by                                                           |
| -------- | ---------- | ------------------------------------------------------------------- |
| node     | 24         | the app, Metro, every script                                        |
| pnpm     | 12         | installs. Any other package manager is refused by `only-allow pnpm` |
| java     | temurin-17 | Gradle and Maestro                                                  |
| ruby     | 3.3        | fastlane and CocoaPods                                              |
| typos    | 1.52.2     | `make check-spell`                                                  |
| gitleaks | 8.30.1     | `make check-secrets`, the pre-commit hook                           |

`typos` is pinned rather than `latest` so this repo and
`shared-workflows` can never disagree about what counts as a typo.

mise's `[env]` block also exports `EXPO_NO_TELEMETRY=1`, `LANG=en_US.UTF-8` when
your shell sets no locale (fastlane and CocoaPods need UTF-8), and `APP_PORT_BASE`
(see [Ports](#ports)), puts `node_modules/.bin` on `PATH` (so `biome`, `oxlint`
and `expo` run without a `pnpm exec` prefix), and loads `.env.local` if you have
one — a gitignored file for per-machine overrides. There is no `.envrc`: see
[ADR 0007](https://github.com/blinkbitcoin/shared-workflows/blob/main/docs/decisions/app-0007-mise-not-nix.md) for why direnv
is not a second mechanism here.

Then check the rest of the machine:

```sh
make doctor
```

The doctor is the shared tooling's (`pnpm exec doctor`). Its requirements are
the package's `doctor.requirements.json`: node, pnpm, java, ruby, watchman,
xcodebuild (macOS, 26.4+), pod (macOS), adb, and maestro (optional), plus the
`ANDROID_HOME` environment variable and `bundle check` (the fastlane gems
`make check-release` needs — `make install` installs them). A
`doctor.requirements.json` here would add or replace entries by name; this
repository needs none. Each failure prints its own fix hint. Run it before asking
anyone why a build fails.

## First run

```sh
make install      # pnpm deps, Ruby gems (vendor/bundle) and the git hooks
make ports        # what every port will be (see "Ports" below)
make dev-api      # terminal 1: the GraphQL mock API
make dev          # terminal 2: Metro for the dev client
make dev-ios      # terminal 3: prebuild if needed, build, launch the simulator
make dev-android  # or the Android emulator
```

`make dev-web` starts the Expo web dev server instead, and `make build-web`
produces the static export in `dist/`.

Environment defaults come from `.env.development` (committed, all public
values). `.env.example` is the documented list of every variable, public and
build-time. Only `EXPO_PUBLIC_*` reaches app code; see
[architecture.md](architecture.md).

The first `make dev-ios` or `make dev-android` runs a prebuild and, on iOS, a pod
install, so it takes a while. Later runs are incremental.

## Ports

Nothing here hardcodes a port. Every one is `APP_PORT_BASE` (default `8080`)
plus a fixed offset, so a second worktree of this repo runs side by side with
the first by moving a single variable:

| Variable           | Default | Offset | What listens                                                  |
| ------------------ | ------- | ------ | ------------------------------------------------------------- |
| `APP_PORT_BASE`    | `8080`  | —      | the base every other port derives from                        |
| `METRO_PORT`       | `8081`  | +1     | Metro / the Expo dev server (`make dev`)                      |
| `MOCK_API_PORT`    | `8082`  | +2     | the graphql-yoga mock API (`make dev-api`)                    |
| `WEB_PREVIEW_PORT` | `8083`  | +3     | `expo serve dist`, the Playwright preview server (web target) |

Metro's offset is `+1` on purpose: `8081` is Expo's own default and the port the
`expo-development-client` deep link assumes, so the default base leaves every
existing instruction true.

The `ports` program of `@blinkbitcoin/app-tooling` is the table, and it is the only thing that derives a port.
`.mise.toml`'s `[env]` exports `APP_PORT_BASE` — the _input_ — and nothing else;
the Makefile's run targets `eval "$(pnpm exec ports --sh)"` to get the
three _outputs_, and so does the `check:unused` script, because knip loads
`playwright.config.ts`. Keeping one producer is not tidiness: a mirrored
`METRO_PORT=8081` sitting in the environment is indistinguishable from a
deliberate override, and `APP_PORT_BASE=8090` would then quietly do nothing.

So the three service variables are normally unset, and setting one by hand
(`MOCK_API_PORT=4444 make dev-api`) means exactly what it says — override this
one service, leave the rest on the base. Run `make ports` to see what any
combination resolves to.

To run a second worktree alongside this one:

```sh
git worktree add ../rnmt-feature -b feature origin/main
cd ../rnmt-feature && mise trust
APP_PORT_BASE=8090 make ports     # 8091 / 8092 / 8093
APP_PORT_BASE=8090 make dev-api   # 8092
APP_PORT_BASE=8090 make dev       # 8091
```

A worktree may also live _inside_ the checkout: Claude Code puts its own under
`.claude/worktrees/<name>/`. Every tool that walks the tree (Jest, Metro,
oxlint, Biome, knip, tsc, typos, Semgrep, CodeQL) skips that directory, so
`make check` and `make test-unit` in the main checkout see only its own files.
See [quality.md](quality.md#worktrees-inside-the-checkout-are-not-this-checkout).

`EXPO_PUBLIC_API_URL` is the one value that is _not_ exported by mise either:
Expo bakes it into the bundle, so `.env.development` carries the mock API's
default URL for a bare `expo start`, and the Makefile's run targets export the
derived one over it.

`scripts/port-pins.test.mjs` (`pnpm test:scripts`) runs the shared `check-ports`, which
greps the tracked tree for a bare port literal and fails naming the file. If a new
file genuinely needs one, name it in `ports.allow` in `app-tooling.json` with a reason.

## The dev client and the deep link

This app uses `expo-dev-client`, not Expo Go. `make dev` runs
`expo start --dev-client`.

The dev client's launcher screen discovers Metro over Bonjour, and Bonjour does
not work on a simulator or an emulator. Waiting for a "DEVELOPMENT SERVERS"
entry there is waiting forever. Open the app through the deep link instead:

```sh
eval "$(pnpm exec ports --sh)"   # $METRO_PORT; see "Ports" above

# iOS simulator
xcrun simctl openurl booted "rnmt://expo-development-client/?url=http%3A%2F%2Flocalhost%3A$METRO_PORT"

# Android emulator
adb shell am start -a android.intent.action.VIEW \
  -d "rnmt://expo-development-client/?url=http%3A%2F%2F10.0.2.2%3A$METRO_PORT"
```

`make test-e2e-ios` and `make test-e2e-android` do exactly this before running
the flows, with the shared tooling's `app-launch.sh` (the script CI runs), which
reads the scheme from the Expo config. See [ci.md](ci.md) for the CI half.

## Android and `10.0.2.2`

The emulator reaches the host machine at `10.0.2.2`, not `localhost`. Two
places handle it:

- `src/config/env.ts` rewrites `://localhost` to `://10.0.2.2` in
  `EXPO_PUBLIC_API_URL` when running in development on Android.
- `make test-e2e-android` runs `adb reverse` for `$METRO_PORT` and
  `$MOCK_API_PORT` (the shared tooling's `android-emulator.sh prepare`, handed
  both by `scripts/e2e/maestro.sh`), so Metro and the mock API are reachable by
  their host ports too.

A physical Android device needs neither: use `adb reverse` yourself, or point
`EXPO_PUBLIC_API_URL` at the host's LAN address.

## Prebuild and native debugging

`ios/` and `android/` are generated and gitignored. **Never commit them.**
Regenerate them locally only when you are debugging a config plugin:

```sh
make prebuild        # expo prebuild --clean, writes ios/ and android/
make check-prebuild  # prebuilds both platforms into a temp dir and asserts the plugin output
```

`make check-prebuild` is **not** part of `make check` — it runs two full
prebuilds, which is too slow for the static gate (see
[quality.md](quality.md)); run it yourself before pushing a native change. It
never touches your `./ios` or `./android`: it copies the repo into a temp directory twice,
once with OTA off and once with `OTA_ENABLED=true`, and greps the generated
projects for the plugin output. `make clean` removes the generated projects
and the caches; `make reset` also reinstalls `node_modules`.

The prebuild-diff workflow for a plugin change is in
[native-extensions.md](native-extensions.md).

## Git hooks

`pnpm install` runs `lefthook install` through the `prepare` script, so the
hooks are active after `make install`. Most come from the shared file
`lefthook.yml` extends (`@blinkbitcoin/app-tooling/expo/lefthook.yml`); this
app adds only the post-merge and post-checkout installs. (`make install` also
runs `bundle install` into `vendor/bundle`; `NO_BUNDLE=1 make install` skips
that half.)

| Hook                          | Runs                                                                                                                                                |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pre-commit`                  | Biome check with `--write` on staged files, oxlint on staged JavaScript and TypeScript, typos on staged files,<br>gitleaks on the staged diff       |
| `commit-msg`                  | commitlint on the message                                                                                                                           |
| `pre-push`                    | `pnpm check:types`, `pnpm check:unused`, and Jest limited to what changed since `origin/main`                                                       |
| `post-merge`, `post-checkout` | Reinstall dependencies when the lockfile changed between the two revisions<br>(the shared tooling package's `hooks/install-if-lockfile-changed.sh`) |

Escape hatches, for when a hook is wrong and you know why:

```sh
git commit --no-verify     # skip pre-commit and commit-msg
LEFTHOOK=0 git push        # skip pre-push
LEFTHOOK=0 git commit      # skip every hook for one command
```

CI runs the same checks, so an escape hatch defers work, it does not remove it.

For a standing personal tweak, write `lefthook-local.yml` instead — it is
gitignored and merges over `lefthook.yml`, so your workaround does not become
everyone's. `pre-commit` is skipped outright during a merge or a rebase: those
commits already passed the hook once.

## Troubleshooting

| Symptom                                                                                                        | Fix                                                                                                                                                                                                                                                                                                                                                     |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Metro serves stale JS, or a module resolves oddly                                                              | `pnpm start --clear`, or `make clean` for the caches and generated projects                                                                                                                                                                                                                                                                             |
| `Watchman` errors, or file changes are not picked up                                                           | `watchman watch-del-all`, then restart Metro. `make doctor` checks watchman is installed                                                                                                                                                                                                                                                                |
| iOS build fails on a pod that was just added                                                                   | `make prebuild`, which reruns pod install, or delete `ios/` and let `make dev-ios` regenerate it                                                                                                                                                                                                                                                        |
| `make check-expo-health` warns about Expo SDK drift                                                            | `pnpm expo install --check` is the fix path, once `minimumReleaseAge` lets the patch in. The drift is a warning,<br>not a failure: [ADR 0012](https://github.com/blinkbitcoin/shared-workflows/blob/main/docs/decisions/app-0012-expo-sdk-drift-is-advisory.md) says why. Genuine exceptions go in `expo.install.exclude` in `package.json`             |
| A `pnpm install` fails on a package that is too new                                                            | `minimumReleaseAge` in `pnpm-workspace.yaml` is 1 day.<br>Wait, or add an exact `name@version` entry to `minimumReleaseAgeExclude` with a comment saying why                                                                                                                                                                                            |
| A `pnpm install` fails with a trust-policy / provenance-downgrade error                                        | `trustPolicy: no-downgrade` in `pnpm-workspace.yaml`.<br>pnpm compares publish dates across every major of a package, so a later, stronger release can still read as a downgrade.<br>Confirm with `pnpm audit` that the package is not actually vulnerable, then add an exact `name@version` entry<br>to `trustPolicyExclude` with a comment saying why |
| `Cannot find native module 'HelloNative'`                                                                      | You are on web or in Expo Go. Build a dev client: `make dev-ios` or `make dev-android`                                                                                                                                                                                                                                                                  |
| The app cannot reach the API on Android                                                                        | The emulator needs `10.0.2.2`. See above                                                                                                                                                                                                                                                                                                                |
| The dev client sits on its launcher screen                                                                     | Open the `expo-development-client` deep link. See above                                                                                                                                                                                                                                                                                                 |
| Type errors in `src/graphql/generated/`                                                                        | Do not edit it. Run `make gen-graphql`.<br>It imports `@graphql-typed-document-node/core`, which is why that package is a direct dependency                                                                                                                                                                                                             |
| A release Android build dies in `createBundleReleaseJsAndAssets` with "Cannot find module 'babel-preset-expo'" | `publicHoistPattern` in `pnpm-workspace.yaml` exists for this. Do not remove that entry. See [quality.md](quality.md)                                                                                                                                                                                                                                   |
| A script fails now and then with status 139, e.g. `grep failed with status 139` from `make verify-ios`         | A `LC_ALL=C cmd` prefix crashing a Homebrew bash in a forked subshell (CoreFoundation is not fork-safe).<br>Write `env LC_ALL=C cmd`; `check-shell-locale` (`make check-ci`) enforces it. See the [family rules](../AGENTS.md#family-rules)                                                                                                             |
| `make check-release` says to run `bundle install`                                                              | You skipped the Ruby half of `make install` (`NO_BUNDLE=1`, or an older clone).<br>Re-run `make install`. Ruby gems are not committed                                                                                                                                                                                                                   |

## Editors

The repo commits `.editorconfig` (LF, UTF-8, two-space indent, tabs in the
`Makefile`, four spaces in Swift, Kotlin and Gradle files) and no editor
settings. Biome reads it, through `formatter.useEditorconfig`.

For VS Code or Cursor, install the Biome extension and the oxc extension
(oxlint), set Biome as the default formatter, and turn format-on-save on. The
two are not interchangeable here: Biome formats and does the generic linting,
oxlint only carries React and Expo semantic rules. The ownership split is in
[quality.md](quality.md).

TypeScript path aliases (`@/*` to `src/*`) come from `tsconfig.json`, so any
editor using the workspace TypeScript version resolves them without extra
configuration.
