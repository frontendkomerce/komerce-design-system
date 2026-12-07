# Deployment & Release Guide

How to build, verify and publish the `@komerce-design/*` packages. Audience: DevOps and release owners. Day-to-day authoring (Figma sync, components) lives in [README.md](README.md) and [AGENTS.md](AGENTS.md).

## What ships

Six npm packages, built from `library/*` (see `PACKAGES` in [`scripts/publish.mjs`](scripts/publish.mjs)):

`@komerce-design/tokens` · `react` · `vue3` · `svelte` · `vue2` · `angular`

They are published to two registries:

| Registry | When | Versions |
| --- | --- | --- |
| GitLab Package Registry (project-level) | automatically, by CI | dev builds (`dev` dist-tag) and releases (`latest`) |
| npmjs.com (public) | manually, after a release is in GitLab | releases only (`latest`) |

The `version` in `library/*/package.json` is only a base. The publish script writes the real version into each `package.json`, publishes, and restores the file, so release versions never get committed.

## Requirements

| Tool | Version | Source of truth |
| --- | --- | --- |
| Node.js | 22 or newer | `engines` in `package.json`; CI image `node:22-bookworm-slim` |
| pnpm | 10.34.5 | `packageManager` in `package.json`; `corepack enable` picks it up |
| Chrome / Chromium | any recent | only for the a11y audit, browser tests and e2e (`make audit`, `make test-browser`, `make e2e`); set `CHROME_BIN` |

Local development uses the Nix dev shell (`direnv`). CI does not need Nix.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm install --frozen-lockfile` | install exactly what `pnpm-lock.yaml` pins |
| `pnpm build` | build the compiler and toolchain, then compile `library/*` |
| `pnpm typecheck` · `pnpm test` | typecheck and test every package, plus the size budget |
| `pnpm docs:build` | build the docs content and the 5 framework docs apps into `apps/docs-*/dist` |
| `node scripts/a11y-audit.mjs --enforce` | axe-core a11y gate over the built docs (needs Chrome) |
| `node --test scripts/angular-*.test.mjs` | Angular components rendered in headless Chrome (needs `pnpm build` and Chrome) |
| `FRAMEWORK=<fw> pnpm e2e` | Playwright end-to-end specs over the built docs for one framework (needs `pnpm docs:build` and Chrome) |
| `node scripts/publish.mjs --target <gitlab\|npm> --mode <dev\|prod> [--version vX.Y.Z] [--dry-run]` | publish the six packages |
| `node scripts/cleanup-gitlab-packages.mjs` | keep only the newest dev versions in the GitLab registry |

The Makefile wraps the same commands for local use: `make check` (build, typecheck, test), `make docs-build`, `make audit`, `make test-browser`, `make e2e`, `make docs-view` (serves the docs on `http://127.0.0.1:4326`).

## CI pipeline (`.gitlab-ci.yml`)

| Stage | Job | Runs on | Does |
| --- | --- | --- | --- |
| verify | `check` | MRs, `development`, `main`, `v*` tags | build, typecheck, test; keeps `library/*/dist` as an artifact |
| verify | `docs` | same | builds the docs; keeps `apps/docs-*/dist` for 7 days |
| verify | `audit` | MRs, `development`, `main` (manual, may fail) | installs Chromium, builds the docs, runs the a11y gate, the Angular browser tests and the e2e specs for all five frameworks |
| publish | `publish:dev` | `development` (auto); MRs (manual) | GitLab registry, version `<base>-dev.<pipeline iid>.<sha>`, dist-tag `dev` |
| publish | `publish:prod` | tags `vX.Y.Z` | GitLab registry, version `X.Y.Z`, dist-tag `latest` |
| publish | `publish:npm` | tags `vX.Y.Z` (manual) | npmjs.com, version `X.Y.Z`, public, after `publish:prod` succeeded |
| cleanup | `cleanup:dev` | after `publish:dev` | deletes dev versions beyond `KEEP_DEV_VERSIONS` |

## CI/CD variables

Set these in GitLab under **Settings → CI/CD → Variables**. Mark tokens as *Masked*, and set *Protected* on the ones only tag pipelines need.

| Variable | Needed by | Value | Notes |
| --- | --- | --- | --- |
| `CI_JOB_TOKEN`, `CI_PROJECT_ID`, `CI_API_V4_URL` | publish to GitLab | provided by GitLab | nothing to set |
| `NPM_TOKEN` | `publish:npm` | npm granular access token with *Read and write* on the `@komerce-design` scope | Protected + Masked. Max lifetime is 90 days, so schedule a rotation (see below) |
| `GITLAB_CLEANUP_TOKEN` | `cleanup:dev` | project or group access token, `api` scope, role allowed to delete packages | Without it the job logs a skip and succeeds |
| `KEEP_DEV_VERSIONS` | `cleanup:dev` | number, default `5` | dev versions kept per package |
| `GITLAB_NPM_TOKEN` | manual publish outside CI | personal or project token with `write_package_registry` | fallback when `CI_JOB_TOKEN` is absent |

## Releasing

1. Merge into `development`. CI publishes a dev build to the GitLab registry under the `dev` dist-tag. Consumers test it with `pnpm add @komerce-design/react@dev`.
2. When `development` is ready, merge it into `main`.
3. Tag the release on `main` and push the tag:
   ```bash
   git tag v1.2.0
   git push origin v1.2.0
   ```
   `check` and `docs` run first, then `publish:prod` publishes `1.2.0` to the GitLab registry as `latest`.
4. To ship the same version publicly, open the tag pipeline and run the manual `publish:npm` job.

Re-running a failed release job is safe. Versions that already exist in the registry are skipped, so a run that stopped halfway finishes the remaining packages.

### Dry run before tagging

```bash
pnpm build
node scripts/publish.mjs --target gitlab --mode prod --version v1.2.0 --dry-run
node scripts/publish.mjs --target npm    --mode prod --version v1.2.0 --dry-run
```

`--dry-run` packs every package without uploading anything and needs no token.

## One-time setup for npmjs.com

1. Create the npm organization `komerce-design` (the package scope) or confirm who owns it, and add the release owners as members.
2. Decide the 2FA policy under the package settings. Publishing from CI needs a granular token with **Bypass 2FA** enabled, so do not choose the setting that disallows tokens.
3. Create a granular access token: *Packages and scopes* → *Read and write* → `@komerce-design`. Store it as `NPM_TOKEN` (see the table above).
4. Put a calendar reminder before the token expires. npm caps write tokens at 90 days, and trusted publishing (OIDC) is documented only for GitLab.com, not for self-managed GitLab such as `gitlab.komerce.id`.

## Installing the packages (consumers)

**From npmjs.com:** no setup needed.

```bash
pnpm add @komerce-design/tokens @komerce-design/react
```

**From the GitLab registry** (dev builds, or before a release reaches npm), add a project `.npmrc`:

```ini
@komerce-design:registry=https://gitlab.komerce.id/api/v4/projects/<PROJECT_ID>/packages/npm/
//gitlab.komerce.id/api/v4/projects/<PROJECT_ID>/packages/npm/:_authToken=${GITLAB_NPM_TOKEN}
```

`<PROJECT_ID>` is shown under the project name on the GitLab project page. `GITLAB_NPM_TOKEN` needs `read_package_registry` (a deploy token works). Keep the token in the environment, never in the committed `.npmrc`.

Use one registry per project. The `@komerce-design:registry` line sends every `@komerce-design/*` package to that registry.

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| `The npm target publishes releases only` | `--target npm` with `--mode dev` | dev builds go to GitLab only |
| `Missing NPM_TOKEN for publishing to npm` | variable missing, or not available on this ref | `NPM_TOKEN` is Protected: protect the `v*` tags too (**Settings → Repository → Protected tags**) |
| `403` or `E401` from npm | token expired or lacks the scope | rotate `NPM_TOKEN` |
| `Missing CI_PROJECT_ID or --registry` | publishing to GitLab outside CI | pass `--registry <project registry URL>` and set `GITLAB_NPM_TOKEN` |
| `cleanup:dev` says it skipped | `GITLAB_CLEANUP_TOKEN` not set | add the token if old dev versions should be deleted |
| `STOP: Chrome not found` in `audit` | Chromium missing | the job installs it with apt; locally set `CHROME_BIN` |
