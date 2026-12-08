.PHONY: install build compile typecheck test check test-browser e2e audit docs-build docs-export docs-view example-react clean

HAS_PNPM := $(shell command -v pnpm 2>/dev/null)
NIX_BIN := $(shell command -v nix 2>/dev/null || echo /nix/var/nix/profiles/default/bin/nix)
NIX_EXEC := $(if $(HAS_PNPM),,$(NIX_BIN) develop --command)

# Install workspace dependencies (pnpm-lock.yaml).
install:
	$(NIX_EXEC) pnpm install

# Build the internal packages, then compile src/* into library/*.
build:
	$(NIX_EXEC) pnpm build

# Recompile src/* into library/* only (the compiler must already be built).
compile:
	$(NIX_EXEC) node scripts/compile-library.mjs

typecheck:
	$(NIX_EXEC) pnpm typecheck

# Every package test suite, the root script tests, the docs API check and the size budget.
test:
	$(NIX_EXEC) pnpm test

# Gate 1 of "done" (AGENTS.md §8).
check: build typecheck test
	@echo "All checks passed successfully."

# Builds real library components and asserts on them in headless Chrome (CHROME_BIN overrides the
# macOS default path). Kept out of `test` because it needs Chrome. Run `make build` first.
test-browser:
	$(NIX_EXEC) node --test scripts/angular-*.test.mjs

# Playwright over the built docs for all 5 frameworks (starts its own docs server). Run
# `make build docs-build` first; FRAMEWORKS="react vue3" narrows it.
FRAMEWORKS ?= react vue3 vue2 svelte angular
e2e:
	@for fw in $(FRAMEWORKS); do echo "== e2e $$fw"; FRAMEWORK=$$fw $(NIX_EXEC) pnpm e2e || exit 1; done

# Gate 2 of "done": headless Chrome + axe-core over the built docs, 5 frameworks; fails on any
# serious/critical violation except report-only color-contrast. ARGS="--components A,B" narrows it.
audit:
	$(MAKE) docs-build
	$(NIX_EXEC) node scripts/a11y-audit.mjs --enforce $(ARGS)

# Build packages/docs-content and the 5 framework docs apps into apps/docs-*/dist.
docs-build:
	$(NIX_EXEC) pnpm docs:build

# Assemble the static docs site (landing, guides, tokens, 5 SPAs) into apps/docs-serve/dist.
docs-export: docs-build
	$(NIX_EXEC) pnpm docs:export

# Serve the built docs on http://127.0.0.1:4326.
docs-view: docs-build
	$(NIX_EXEC) node apps/docs-serve/server.mjs

# Standalone React consumer app (apps/example-react) on the Vite dev server.
example-react:
	$(NIX_EXEC) pnpm --dir apps/example-react dev

# Remove build outputs; `make build` recreates them.
clean:
	rm -rf library/*/dist packages/*/dist apps/*/dist
