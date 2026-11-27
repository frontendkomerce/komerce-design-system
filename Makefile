.PHONY: install test test-ts typecheck build check clean run dev listen sync regen compile review docs-build docs-view example-react preview-pr preview-build dev-sync audit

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

run:
	$(NIX_EXEC) node apps/api/dist/cli.js

dev: build listen

review:
	$(NIX_EXEC) pnpm --dir apps/docs dev

docs-build:
	$(NIX_EXEC) pnpm --dir packages/docs-content build
	$(NIX_EXEC) pnpm --filter @komerce-design/docs-react --filter @komerce-design/docs-vue3 --filter @komerce-design/docs-vue2 --filter @komerce-design/docs-svelte --filter @komerce-design/docs-angular build

docs-view: docs-build
	$(NIX_EXEC) node apps/docs-serve/server.mjs

example-react:
	$(NIX_EXEC) pnpm --dir apps/example-react dev

preview-pr:
	$(NIX_EXEC) ./scripts/preview-pr.sh "$(BRANCH)" dev

preview-build:
	$(NIX_EXEC) ./scripts/preview-pr.sh "$(BRANCH)" build

dev-sync:
	$(NIX_EXEC) ./scripts/dev-sync.sh $(ARGS)

build:
	$(NIX_EXEC) pnpm build

typecheck:
	$(NIX_EXEC) pnpm typecheck

test:
	$(NIX_EXEC) pnpm test

test-ts: test

check: build typecheck test
	@echo "All checks passed successfully."

# Accessibility gate (headless Chrome + axe-core over the built docs, 5 frameworks): fails on any
# serious/critical violation except report-only color-contrast. ARGS="--components A,B" narrows it.
audit:
	$(NIX_EXEC) pnpm --dir apps/docs build
	$(NIX_EXEC) node apps/docs/scripts/a11y-audit.mjs --enforce $(ARGS)

clean:
	rm -rf dist
