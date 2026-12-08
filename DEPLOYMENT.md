# Deployment & Release Guide

How the `@km-design-system/*` packages are verified and published, and what has to be set up on GitHub and npmjs.com for that to work. Audience: release owners and whoever administers the repository. Day-to-day development lives in [CONTRIBUTING.md](CONTRIBUTING.md); component authoring in [AGENTS.md](AGENTS.md).

## What ships

Six public npm packages, built from `library/*` (see `PACKAGES` in [`scripts/publish.mjs`](scripts/publish.mjs)):

`@km-design-system/tokens` · `react` · `vue3` · `svelte` · `vue2` · `angular`

| Where | When | Version |
| --- | --- | --- |
| npmjs.com | a `vX.Y.Z` tag is pushed and a release owner approves the `npm` environment | `X.Y.Z` on `latest`; a prerelease (`X.Y.Z-rc.N`) on `next` |
| GitHub Actions artifact `packages` | every PR and every push to `main` | the base version in `library/*/package.json`, as `.tgz` files, kept 14 days |

Nothing but tagged releases goes to npm: npm versions cannot be reused once published, so PR builds stay as artifacts. To try one in a consumer app, download the `packages` artifact from the PR's CI run and install the tarballs:

```bash
pnpm add ./km-design-system-tokens-0.1.0.tgz ./km-design-system-react-0.1.0.tgz
```

The `version` in `library/*/package.json` is only a base. The publish script writes the release version into each `package.json`, publishes, and restores the file, so release versions never get committed.

## Requirements

| Tool | Version | Source of truth |
| --- | --- | --- |
| Node.js | 22 or newer | `engines` in `package.json`; CI uses `actions/setup-node` with `node-version: 22` |
| pnpm | 10.34.5 | `packageManager` in `package.json`; `pnpm/action-setup` and `corepack` both read it |
| npm | 11.5.1 or newer, for publishing only | npm trusted publishing; `release.yml` installs `npm@11.21.3` |
| Chrome | any recent | the a11y audit, Angular browser tests and e2e; set `CHROME_BIN` (CI: `/usr/bin/google-chrome`) |

## Workflows (`.github/workflows`)

| Workflow | Job | Runs on | Does |
| --- | --- | --- | --- |
| `ci.yml` | `check` | PRs, pushes to `main` | `pnpm build`, `typecheck`, `test` (= `make check`), then packs `library/*` into the `packages` artifact |
| `ci.yml` | `docs` | PRs only | `pnpm docs:build`, the axe-core a11y gate, Angular browser tests, Playwright e2e for all five frameworks, `check:behaviors`; uploads `apps/docs-*/dist` as the `docs` artifact (7 days) |
| `release.yml` | `publish` | tags `v*.*.*`, after approval of the `npm` environment | install, build, typecheck, test, then `node scripts/publish.mjs` |

`release.yml` re-runs the full check on the tagged commit instead of trusting an earlier run.

## One-time setup: GitHub

Repository: `github.com/frontendkomerce/komerce-design-system` (public). Settings below are in the repository's **Settings**.

1. **Actions → General**: allow GitHub Actions, and leave *Workflow permissions* on *Read repository contents*. The workflows ask for anything more themselves (`id-token: write` in `release.yml`).
2. **Rules → Rulesets → New branch ruleset** for `main`:
   - require a pull request before merging;
   - require the status check `check`;
   - require branches to be up to date before merging (`docs` does not run again on `main`);
   - block force pushes.
   Add `docs` as a required check once its runtime is known; until then it runs on every PR but does not block.
3. **Rules → Rulesets → New tag ruleset** for `v*`: restrict creation, update and deletion to the release owners. Pushing a tag is what starts a release.
4. **Environments → New environment** named exactly `npm`:
   - *Required reviewers*: the release owners;
   - *Deployment branches and tags*: selected tags only, pattern `v*`.
   The name has to match `environment: npm` in `release.yml` and the trusted publisher settings on npm.
5. Runners: standard GitHub-hosted runners are free for public repositories. Self-hosted runners are not an option for publishing, because npm trusted publishing supports GitHub-hosted runners only.

## One-time setup: npmjs.com

The packages do not exist on npm yet, and a trusted publisher is configured from a package's own settings page. So the first release uses a token; every release after it uses trusted publishing (OIDC) with no secret at all.

**Before the first release**

1. Create the npm organization `km-design-system` (the package scope), or confirm who owns it, and add the release owners as members.
2. Create a granular access token with *Read and write* on the `@km-design-system` scope and *Bypass 2FA* enabled.
3. In GitHub, **Environments → `npm` → Environment secrets**, add it as `NPM_TOKEN`.

**First release**: follow [Releasing](#releasing). `scripts/publish.mjs` uses `NPM_TOKEN` when it is set.

**Switch to trusted publishing** right before the second release. A new trusted publisher configuration expires if it is not used for a successful publish within 2 days.

1. For each of the six packages, open **Settings → Trusted publishing → GitHub Actions** and enter:

   | Field | Value |
   | --- | --- |
   | Organization or user | `frontendkomerce` |
   | Repository | `komerce-design-system` |
   | Workflow filename | `release.yml` |
   | Environment | `npm` |

   Under the allowed actions, allow direct `npm publish`. The script runs `npm publish`, and configurations created after 3 Sep 2026 only allow `npm stage publish` by default. Fields are case-sensitive, and an existing configuration cannot be edited, only deleted and recreated.
2. Delete the `NPM_TOKEN` environment secret and revoke the token on npmjs.com. Without it, `scripts/publish.mjs` falls back to OIDC.
3. Release, then confirm the job log shows `auth: oidc`.
4. For each package, set **Settings → Publishing access** to *Require two-factor authentication and disallow tokens*. Trusted publishing keeps working, because it does not use a token.

Trusted publishing matches `repository.url` in each `library/*/package.json` (`git+https://github.com/frontendkomerce/komerce-design-system.git`) against the workflow's repository. Moving the repository means updating those six files and recreating all six trusted publishers. Because the repository and packages are public, releases published through trusted publishing get provenance attestations automatically; the first, token-based release ships without them.

## Releasing

1. Merge the changes into `main` through a PR, with `check` green.
2. Tag the release on `main` and push the tag:
   ```bash
   git switch main && git pull
   git tag v1.2.0
   git push origin v1.2.0
   ```
3. In **Actions → Release**, approve the `npm` environment. The job checks the tagged commit again and publishes `1.2.0` to npm as `latest`.
4. Check the result: `npm view @km-design-system/react version`.

A tag such as `v1.2.0-rc.1` publishes a prerelease on the `next` dist-tag, so `pnpm add @km-design-system/react` keeps resolving to the last stable release.

Re-running a failed release job is safe: versions already on npm are skipped, so a run that stopped halfway finishes the remaining packages.

### Dry run before tagging

```bash
pnpm build
node scripts/publish.mjs --version v1.2.0 --dry-run
```

`--dry-run` packs every package without uploading anything and needs no credentials.

## Installing the packages (consumers)

```bash
pnpm add @km-design-system/tokens @km-design-system/react
```

No token or `.npmrc` is needed. The consumer guide is `packages/docs-content/guides/guide/getting-started.md`.

## Recurring work

| What | When |
| --- | --- |
| Review who is in the `npm` environment's reviewers, the `v*` tag ruleset and the npm organization | when someone joins or leaves the release owners |
| Bump `npm@11.21.3` in `release.yml` | when trusted publishing needs a newer npm, or with other dependency updates |
| Bump the pinned action majors (`actions/checkout@v7`, `actions/setup-node@v7`, `pnpm/action-setup@v6`, `actions/upload-artifact@v7`) | when GitHub deprecates the runtime they use |

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| `No npm credentials: run in GitHub Actions with id-token: write …` | no `NPM_TOKEN` and no OIDC environment | publish from `release.yml`, or set `NPM_TOKEN` for a manual first publish |
| `Publishing requires --version, RELEASE_VERSION, or a v* tag` | the script ran without a version | pass `--version vX.Y.Z`; in CI it reads the pushed tag |
| npm `E404` / `E403` on publish under OIDC | the trusted publisher does not match the run, or does not allow `npm publish` | compare owner, repository, `release.yml`, environment `npm` and `repository.url` exactly, then recreate the configuration |
| The release job waits forever | nobody approved the `npm` environment | a required reviewer approves it in the run page |
| `STOP: Chrome not found at …` in `docs` | `CHROME_BIN` points at a missing binary | the runner image ships `/usr/bin/google-chrome`; locally set `CHROME_BIN` |
