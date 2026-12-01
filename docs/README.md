# Documentation index

Start here. Every page below is kept next to the code it describes (the general
CI, release, OTA and security procedures live in
[shared-workflows](https://github.com/blinkbitcoin/shared-workflows/blob/main/docs/README.md)), and every
`make` target it quotes is one the repo actually has (`make help` lists them
all).

## Which doc when

| You want to...                                                                             | Read                                                                                                                                                                                |
| ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Get the app running on a simulator or emulator for the first time                          | [local-dev.md](local-dev.md)                                                                                                                                                        |
| Understand the folder layout, data flow, providers and env model                           | [architecture.md](architecture.md)                                                                                                                                                  |
| Know which linter owns a rule, or why a gate failed                                        | [quality.md](quality.md)                                                                                                                                                            |
| Run the security scanners, see what this app accepts, or turn one off                      | [security.md](security.md)                                                                                                                                                          |
| Write a test, add a Maestro flow, or read a failed CI run                                  | [testing.md](testing.md)                                                                                                                                                            |
| Add a native capability, a config plugin or a local Expo module                            | [native-extensions.md](native-extensions.md)                                                                                                                                        |
| Wire a crash reporter, or find the OTA and crash-reporting overview                        | [ota-and-crash-reporting.md](ota-and-crash-reporting.md)                                                                                                                            |
| Turn OTA updates on for this app                                                           | [ota.md](ota.md)                                                                                                                                                                    |
| Get a store account, create credentials, and know what each one can reach                  | [store-accounts.md](store-accounts.md)                                                                                                                                              |
| Take a new app from unsigned builds to a submittable listing                               | [store-accounts.md](store-accounts.md) plus the `store-setup` skill of the [store-release plugin](https://github.com/blinkbitcoin/shared-workflows/tree/main/plugins/store-release) |
| See the store setup and delivery flows as diagrams                                         | [store-setup-flows.md](store-setup-flows.md)                                                                                                                                        |
| See this app's release variables, secrets and environments, or its store listing           | [release-runbook.md](release-runbook.md)                                                                                                                                            |
| Cut a release, promote a build, halt a rollout, roll back an OTA update or rehearse a lane | [the shared docs](https://github.com/blinkbitcoin/shared-workflows/blob/main/docs/README.md)                                                                                        |
| Understand what CI runs, how it maps to `make`, and where the logs are                     | [ci.md](ci.md)                                                                                                                                                                      |
| Know why a choice was made and what the alternatives were                                  | [decisions/README.md](decisions/README.md), which also indexes the moved CI and release decisions                                                                                   |
| Turn this template into your own app                                                       | [template-usage.md](template-usage.md)                                                                                                                                              |

## One line each

| Doc                                                      | Contents                                                                                                                                                                                                |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [architecture.md](architecture.md)                       | Folder map, the routes-only rule, data flow, config and env flow, provider order,<br>error handling, storage split, the updates channel model                                                           |
| [local-dev.md](local-dev.md)                             | Toolchain via mise, `make doctor`, first run, the dev-client deep link, prebuild debugging, a troubleshooting table                                                                                     |
| [quality.md](quality.md)                                 | Biome and oxlint ownership, every gate in `make check`, how to suppress a rule correctly, commit conventions, git hooks                                                                                 |
| [security.md](security.md)                               | The files this app keeps for `make check-security`, how to suppress a finding correctly,<br>the advisories and findings it accepts, and the baseline; the scanners themselves are described upstream    |
| [testing.md](testing.md)                                 | The test layers, coverage rules, RNTL notes, adding a Maestro flow, Playwright, forensics artifacts                                                                                                     |
| [native-extensions.md](native-extensions.md)             | Config plugin vs local Expo module vs build properties,<br>the `hello-native` and `with-build-stamp` walkthroughs, capability recipes                                                                   |
| [ota-and-crash-reporting.md](ota-and-crash-reporting.md) | The `CrashReporter` adapter slot, Sentry and Crashlytics recipes, where dSYMs live, pointer to the OTA doc                                                                                              |
| [ota.md](ota.md)                                         | The `OTA_ENABLED` toggle, replacing the code-signing key, the variables and secrets, and how this app switches channels;<br>the pipeline is described upstream                                          |
| [store-accounts.md](store-accounts.md)                   | Apple, Google, Huawei and Samsung: account signup, which credential to create,<br>what each one can reach, and the repo secret it becomes                                                               |
| [store-setup-flows.md](store-setup-flows.md)             | Swimlanes for the three stores, the three-tier delivery pipeline, conceptual console screens<br>and the mode matrix; the same page with both themes is [store-setup-flows.html](store-setup-flows.html) |
| [release-runbook.md](release-runbook.md)                 | The callers, this app's variables and secrets, GitHub environments, and its store listing and store notes choices;<br>the six steps, versions, rollback and `DRY_RUN=1` are described upstream          |
| [ci.md](ci.md)                                           | The workflow callers, how CI maps to `make`, the dev-client launch mechanism, forensics artifacts, workflow pinning                                                                                     |
| [decisions/README.md](decisions/README.md)               | The ADR index: this app's records, and a line per moved record that links to its upstream file                                                                                                          |
| [template-usage.md](template-usage.md)                   | What `make init` renames and removes when you adopt the template                                                                                                                                        |
| [web-files.txt](web-files.txt)                           | The list of web-only files, read by `make init` when web is declined. Data, not prose                                                                                                                   |

## Elsewhere in the repo

| Path              | Contents                                                                                                                                                                                                   |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AGENTS.md`       | The canonical rules-of-the-road file for humans and coding agents. `CLAUDE.md` includes it                                                                                                                 |
| `.claude/skills/` | The `native-setup` agent skill. The store skills (`store-setup`, `store-consoles`,<br>`store-credentials`, `store-metadata`) are the shared `store-release` plugin that<br>`.claude/settings.json` enables |
| `mocks/README.md` | The mock GraphQL schema, the yoga server and the MSW handlers that share it                                                                                                                                |
| `certs/README.md` | The expo-updates code-signing certificate and key handling                                                                                                                                                 |
