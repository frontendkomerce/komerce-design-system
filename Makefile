.PHONY: install test test-ts test-browser e2e typecheck build check clean listen sync regen compile review docs-build docs-view example-react dev dev-sync audit

HAS_PNPM := $(shell command -v pnpm 2>/dev/null)
NIX_BIN := $(shell command -v nix 2>/dev/null || echo /nix/var/nix/profiles/default/bin/nix)
NIX_EXEC := $(if $(HAS_PNPM),,$(NIX_BIN) develop --command)

install:
	$(NIX_EXEC) pnpm install

compile:
	$(NIX_EXEC) node scripts/compile-library.mjs

sync:
	$(NIX_EXEC) node apps/api/dist/cli.js sync $(ARGS)

regen:
	$(NIX_EXEC) node apps/api/dist/cli.js regen $(ARGS)

listen:
	$(NIX_EXEC) node apps/api/dist/cli.js listen

dev: build listen

review: docs-view

docs-build:
	$(NIX_EXEC) pnpm docs:build

docs-view: docs-build
	$(NIX_EXEC) node apps/docs-serve/server.mjs

example-react:
	$(NIX_EXEC) pnpm --dir apps/example-react dev

preview-pr: docs-view

preview-build: docs-build

dev-sync:
	$(NIX_EXEC) ./scripts/dev-sync.sh $(ARGS)

build:
	$(NIX_EXEC) pnpm build

typecheck:
	$(NIX_EXEC) pnpm typecheck

test:
	$(NIX_EXEC) pnpm test

test-ts: test

# Builds real library components and asserts on them in headless Chrome (CHROME_BIN overrides the
# macOS default path). Kept out of `test` because the CI image has no Chrome. Run `make build` first.
test-browser:
	$(NIX_EXEC) node --test scripts/angular-*.test.mjs

# Playwright over the built docs for all 5 frameworks (starts its own docs server). Run
# `make build docs-build` first; FRAMEWORKS="react vue3" narrows it.
FRAMEWORKS ?= react vue3 vue2 svelte angular
e2e:
	@for fw in $(FRAMEWORKS); do echo "== e2e $$fw"; FRAMEWORK=$$fw $(NIX_EXEC) pnpm e2e || exit 1; done

check: build typecheck test
	@echo "All checks passed successfully."

# Accessibility gate (headless Chrome + axe-core over the built docs, 5 frameworks): fails on any
# serious/critical violation except report-only color-contrast. ARGS="--components A,B" narrows it.
audit:
	$(MAKE) docs-build
	$(NIX_EXEC) node scripts/a11y-audit.mjs --enforce $(ARGS)

clean:
	rm -rf dist
