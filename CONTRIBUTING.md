# Maintainer Onboarding

Everything a new maintainer needs to go from zero to a merged change. What to change and where is in [AGENTS.md](AGENTS.md) (it binds AI agents and humans alike); releasing and the GitHub/npm setup are in [DEPLOYMENT.md](DEPLOYMENT.md).

## 1. Access

Ask an existing maintainer for:

| Access | Needed for |
| --- | --- |
| Collaborator on `github.com/frontendkomerce/komerce-design-system` (*Write*; *Admin* for whoever manages rulesets and environments) | cloning, PRs |
| Reviewer on the `npm` GitHub environment and member of the `km-design-system` npm organization | release owners only |
| View access to the Figma file *Design System Komerce* | syncing components and tokens from Figma |
| A logged-in `agy` CLI, or an OpenAI-compatible endpoint and key | `pnpm komerce sync` and `regen` (LLM authoring); not needed for hand edits |

## 2. Tools

| Tool | Notes |
| --- | --- |
| [Nix](https://nixos.org/download) with flakes + [direnv](https://direnv.net) | recommended. `flake.nix` provides Node 22 and pnpm; `.envrc` loads the shell and `.env` on `cd` |
| or Node.js ≥ 22 + `corepack enable` | corepack picks pnpm 10.34.5 from `packageManager` in `package.json` |
| Google Chrome | `make audit`, `make e2e`, `make test-browser`. The default path is the macOS app bundle; elsewhere set `CHROME_BIN` |
| Figma Desktop | only for running the extractor plugin (`packages/figma-plugin`) |

Every `make` target runs its command directly when `pnpm` is on `PATH`, and through `nix develop --command` otherwise, so `make` works without direnv as long as Nix is installed.

## 3. First setup

```bash
git clone git@github.com:frontendkomerce/komerce-design-system.git
cd komerce-design-system
direnv allow          # skip without Nix + direnv
make install
cp .env.example .env  # LLM settings; see the table in README.md
make check            # ends with "All checks passed successfully."
make docs-view        # http://127.0.0.1:4326, the 5-framework docs
```

If `make check` is green and the docs open, the environment is complete.

## 4. Making a change

1. Branch from `main`: `git switch -c <type>/<short-name>`.
2. Find the file to change in the map in [AGENTS.md §1](AGENTS.md#1-peta-ubah-di-mana). Never edit generated files ([§7](AGENTS.md#7-file-hasil-generate-jangan-diedit-tangan)): `library/*/dist`, `apps/docs-*/dist`, `src/components/utils.ts`.
3. Before changing how a component looks, read its Figma blueprint: `pnpm komerce inspect <Component>`.
4. A bug fix starts with a test that fails on the current code.
5. Run the gates below, then open a PR. CI runs the same gates.
6. Commit messages follow Conventional Commits: `type(scope): description`, for example `fix(dialog): return focus to the opener after Escape`.

## 5. Gates

| Command | When | Needs |
| --- | --- | --- |
| `make check` | every change | — |
| `make audit` | every change to a component, docs content or a docs app | Chrome |
| `make e2e` | every interaction change (keyboard, focus, open/close, controller state) | Chrome, `make build docs-build` first; `FRAMEWORKS="react vue3"` narrows it |
| `make test-browser` | changes to the Angular adapter or host | Chrome, `make build` first |

A change is done when `make check` and `make audit` pass ([AGENTS.md §8](AGENTS.md#8-gate--bukti-selesai)). On a PR, the `check` job must pass before merging; the `docs` job (audit, e2e, behaviour check) runs too and should be green.

`make check` fails when a component grows past its size budget. Raise the budget only on purpose, with `node scripts/size-budget.mjs --update`, and say why in the commit message.

## 6. Make targets

| Target | Does |
| --- | --- |
| `make install` | `pnpm install` |
| `make build` | build the internal packages, then compile `src/*` into `library/*` |
| `make compile` | recompile `src/*` into `library/*` only (after `make build` has run once) |
| `make typecheck` / `make test` | typecheck / tests, API docs check and size budget |
| `make check` | `build` + `typecheck` + `test` |
| `make test-browser` | Angular components in headless Chrome |
| `make e2e` | Playwright over the built docs, 5 frameworks |
| `make audit` | `docs-build` + axe-core, 5 frameworks; `ARGS="--components A,B"` narrows it |
| `make docs-build` / `make docs-view` | build / serve the docs on `http://127.0.0.1:4326` |
| `make example-react` | the standalone React consumer app (`apps/example-react`) |
| `make clean` | delete every `dist/` under `library`, `packages` and `apps` |

The Figma pipeline has its own CLI, `pnpm komerce <sync|inspect|build|regen|listen>` (after `make build`); see [README.md](README.md#cli--makefile-reference).

## 7. Figma sync

The flow is in [README.md](README.md#step-by-step-tutorial-end-to-end-local-workflow). Every sync stores the extraction in `var/extractions/latest.json`, which `inspect`, `regen` and `sync --replay` read. That file is not in git (`var/` is ignored), so on a fresh clone export the extraction from the Figma plugin once and run `pnpm komerce sync <file.json>` before using those commands. Commit the resulting `src/` changes, and save rules that must survive the next sync in `src/knowledge.json`.

## 8. Troubleshooting

| Symptom | Fix |
| --- | --- |
| `STOP: Chrome not found at …; set CHROME_BIN` | install Chrome, or `export CHROME_BIN=<path to chrome>` |
| `pnpm komerce …` cannot find `apps/api/dist/cli.js` | run `make build` first |
| Stale output after switching branches | `make clean && make build` |
| `make` says `nix: command not found` | `pnpm` is not on `PATH` either; install Nix, or Node 22 with `corepack enable` |
