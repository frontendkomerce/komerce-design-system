# Pipeline Overview

Komerce Design is a local-first, VCS-agnostic pipeline bridging design systems in Figma directly to universal Mitosis sources (`src/*`) and standalone multi-framework packages (`library/*`).

## End-to-End Local Workflow

The workflow consists of four stages:

1. **Extraction (`packages/figma-plugin`)**:
   - Runs as a native Figma Desktop plugin (`figma.loadAllPagesAsync()`).
   - Extracts local variables (color, spacing, numbers), paint styles, text styles, and component sets.
   - Supports **Export Extraction JSON ⬇** (100% serverless) or **1-Click Local Sync** against `pnpm komerce listen` (`http://127.0.0.1:8080`).

2. **Deterministic Pre-Compiler & Mitosis Authoring (`packages/mitosis-author`)**:
   - Translates Figma Auto Layout geometry, `boundVariables`, and canonical variant properties into a deterministic Tailwind/Mitosis blueprint before invoking the LLM (`LLM_PROVIDER=agy` or `openai`).
   - Edits universal Mitosis `.lite.tsx` JSX components in `src/components/*.lite.tsx` and `src/icons/*.lite.tsx` using pure headless state helpers (`src/components/utils.ts`) and semantic design tokens (`src/tokens/*`).
   - Feeds compiler, linter, and TypeScript diagnostics back into the LLM in a stateful cross-attempt repair loop.

3. **Multi-Target Compilation & Quality Gate (`packages/mitosis-compiler` & `scripts/compile-library.mjs`)**:
   - Normalizes Mitosis AST patterns, enforces Tier 3 and cross-framework portability rules, and verifies in-memory TypeScript types.
   - Compiles `src/{components,icons}/*.lite.tsx` and copies `src/tokens/*` into standalone workspace packages under `library/*`:
     - **`@km-design-system/tokens`** (`library/tokens`)
     - **`@km-design-system/react`** (`library/react` — `.tsx`)
     - **`@km-design-system/vue3`** (`library/vue3` — Composition API `.vue`)
     - **`@km-design-system/svelte`** (`library/svelte` — `.svelte`)
     - **`@km-design-system/vue2`** (`library/vue2` — Options API `.vue`)
     - **`@km-design-system/angular`** (`library/angular` — `@Component` + `@NgModule` `.ts`)

4. **Local Review & Targeted Regeneration (`apps/docs-*` & `pnpm komerce regen`)**:
   - **Live Multi-Framework Preview (`make docs-build && make docs-view`)**: Inspect all 5 native framework docs apps side-by-side at `http://127.0.0.1:4326`.
   - **Instant CLI Revision**: Run `pnpm komerce regen <Component> "<notes>"` to re-author a single component in-place and recompile `library/*`.
   - **VCS-Agnostic Git Push**: Commit `src/*` and push to GitHub (`github.com/frontendkomerce/komerce-design-system`).
