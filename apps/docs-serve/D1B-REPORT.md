# D1b Probe Report — Per-Framework Native Docs Apps (`packages/docs-content`, `apps/docs-vue2`, `apps/docs-angular`, `apps/docs-serve`)

## 1. Verdict

```
TASK_D1B_DONE
```

- **Shared Content (`packages/docs-content`)**: **PASS** (`node scripts/build.mjs` compiles `content/components/button.md` with `remark-parse` + `remark-directive` + `remark-rehype` + `rehype-stringify` into `dist/button.json` containing 6 ordered `{type:"prose", html}` and `{type:"scenario", id}` blocks).
- **Vue 2.7 App (`apps/docs-vue2`)**: **PASS** (`vite build` exit 0 in 322ms; native Vue 2.7 rendering without `iframe` or Vue 3 coexistence hacks; all `qa web` assertions pass with `anoa errors` and `anoa console --level error` clean).
- **Angular 14.2 App (`apps/docs-angular`)**: **PASS** (`ng build` exit 0 in 6.75s using `@angular/cli@14.2.13`, `@angular-devkit/build-angular@14.2.13`, `@angular/core@14.2.8`, and `typescript@4.7.4` locally inside `apps/docs-angular`; native Angular rendering without `iframe`; all `qa web` assertions pass with `anoa errors` and `anoa console --level error` clean).
- **Single-Origin Static Server (`apps/docs-serve`)**: **PASS** (serves `/vue2/*` from `apps/docs-vue2/dist` and `/angular/*` from `apps/docs-angular/dist` on a single origin so cross-framework toggles and full-screen routes work natively).

---

## 2. Versions Used

| Package | Version | Location / Scope | Role |
|---|---|---|---|
| `unified` | `11.0.5` | `packages/docs-content` | Markdown AST pipeline |
| `remark-parse` | `11.0.0` | `packages/docs-content` | Markdown parser |
| `remark-directive` | `4.0.0` | `packages/docs-content` | `::scenario{id="..."}` block directive parser |
| `remark-rehype` | `11.1.1` | `packages/docs-content` | mdast to hast conversion for prose blocks |
| `rehype-stringify` | `10.0.1` | `packages/docs-content` | HTML serializer for prose blocks |
| `vue` | `2.7.16` | `apps/docs-vue2` | Vue 2.7 runtime & compiler |
| `vite` | `8.3.8` | `apps/docs-vue2` | Vue 2 app bundler |
| `@vitejs/plugin-vue2` | `2.3.4` | `apps/docs-vue2` | Standard Vue 2.7 SFC Vite plugin (zero custom hooks) |
| `@tailwindcss/vite` / `tailwindcss` | `4.3.3` | `apps/docs-vue2` | Tailwind CSS v4 + `@komerce-design/tokens` |
| `@angular/{core,common,compiler,compiler-cli,forms,animations,platform-browser,platform-browser-dynamic}` | `14.2.8` | `apps/docs-angular` (local) | Angular 14.2 runtime & Ivy AoT compiler |
| `@angular/cli` | `14.2.13` | `apps/docs-angular` (local) | Angular 14 CLI (`ng build`) |
| `@angular-devkit/build-angular` | `14.2.13` | `apps/docs-angular` (local) | Angular 14 Webpack 5 browser builder |
| `typescript` | `4.7.4` | `apps/docs-angular` (local) | TypeScript 4.7 compiler required by Angular 14.2 |
| `raw-loader` | `4.0.2` | `apps/docs-angular` (local) | Build-time raw source reader for scenario `.component.ts` files |
| `@tailwindcss/cli` / `tailwindcss` | `4.3.5` / `4.3.3` | `apps/docs-angular` (local) | Build-time Tailwind CSS v4 compiler (`prebuild`) |
| `zone.js` / `rxjs` / `tslib` | `0.11.8` / `7.8.2` / `2.8.1` | `apps/docs-angular` (local) | Standard Angular 14 runtime dependencies |

---

## 3. How Content Blocks & Scenario Sources Are Rendered in Each App

### 3.1 Shared Content (`packages/docs-content`)
- `packages/docs-content/content/components/button.md` contains Indonesian documentation prose interspersed with leaf directives:
  - `::scenario{id="button/basic"}`
  - `::scenario{id="toast/basic"}`
  - `::scenario{id="alert-dialog/basic"}`
- `packages/docs-content/scripts/build.mjs` parses the markdown AST with `unified().use(remarkParse).use(remarkDirective)`, groups consecutive non-directive nodes into `{ "type": "prose", "html": "..." }` blocks rendered via `remark-rehype` + `rehype-stringify`, and emits `{ "type": "scenario", "id": "<component>/<scenario>" }` blocks in order to `packages/docs-content/dist/button.json`.

### 3.2 Vue 2.7 (`apps/docs-vue2`)
- **JSON block rendering**: `src/App.vue` imports `buttonBlocks` from `@komerce-design/docs-content/button.json` and iterates through the ordered blocks with `v-for`:
  - `block.type === 'prose'` renders `<div data-testid="prose-block" v-html="block.html" />`.
  - `block.type === 'scenario'` renders a scenario card (`data-testid="scenario-card-<slug>"`), a link to `/vue2/scenarios/<id>`, a clean demo container (`data-testid="demo-box-<slug>"` without `transform`, `filter`, `overflow: hidden`, or `contain`), the live Vue 2 component via `<component :is="getScenario(block.id).component" />`, and the source code block (`data-testid="code-block-<slug>"`).
- **Build-time source code from the same file**: Each scenario file (`src/scenarios/button/basic.vue`, `src/scenarios/toast/basic.vue`, `src/scenarios/alert-dialog/basic.vue`) is imported twice in `src/App.vue` — once as the live Vue component and once with Vite's built-in `?raw` query (`import buttonBasicCode from './scenarios/button/basic.vue?raw'`).
- **Package imports**: All components and controllers (`Button`, `Toast`, `ToastViewport`, `AlertDialog`, `createOverlayController`) are imported strictly from `@komerce-design/vue2`.

### 3.3 Angular 14.2 (`apps/docs-angular`)
- **JSON block rendering**: `src/app/app.component.ts` imports `buttonBlocks` from `@komerce-design/docs-content/button.json` (with `resolveJsonModule: true`) and iterates over `blocks` with `*ngFor`:
  - `block.type === 'prose'` renders `<div data-testid="prose-block" [innerHTML]="block.html"></div>`.
  - `block.type === 'scenario'` renders the scenario card, full-screen link `/angular/scenarios/<id>`, clean demo container (`data-testid="demo-box-<slug>"`), mounts the real Angular scenario component (`<scenario-button-basic>`, `<scenario-toast-basic>`, `<scenario-alert-dialog-basic>`) via `[ngSwitch]="block.id"`, and renders the source code in `<pre><code>{{ meta.code }}</code></pre>`.
- **Build-time source code from the same file**: `src/app/app.component.ts` reads the exact scenario `.component.ts` source files at `ng build` time via Webpack's `raw-loader` (`import buttonBasicCode from '!!raw-loader!../scenarios/button/basic.component.ts'`).
- **Package imports & workspace linking**: Scenario components import `ButtonModule`, `ToastModule`, `ToastViewportModule`, `AlertDialogModule`, and `createOverlayController` strictly from the package entry `@komerce-design/angular`. Standard Angular CLI `tsconfig.json` `paths` (`"@angular/*": ["./node_modules/@angular/*"]`) ensures linked workspace packages resolve against `apps/docs-angular`'s local Angular 14.2.8 toolchain rather than root/VuePress Angular 22.

---

## 4. Hacks Refused

1. **No custom Vite plugin hook wrappers, alias stripping, or SSR renderer workarounds**: Because `apps/docs-vue2` is a standalone Vue 2.7 + Vite app (no Vue 3 in its module graph), `@vitejs/plugin-vue2` works out of the box with `plugins: [vue2(), tailwindcss()]`.
2. **No `node_modules` patches or root config edits**: Neither root `package.json` nor `pnpm-workspace.yaml` was modified.
3. **No swallowed errors or DOM/CSS workarounds**: Both `anoa errors` and `anoa console --level error` report `0` entries across both flows.

---

## 5. Commands Executed & Exit Codes

| # | Command | Exit Code | Notes |
|---|---|---|---|
| 1 | `nix develop --command make install` | `0` | Installed workspace dependencies |
| 2 | `nix develop --command make build` | `0` | Built compiler, packages, docs, and compiled all 85 components into `library/*` |
| 3 | `nix develop --command pnpm install --config.strict-dep-builds=false` | `0` | Linked new workspace packages (`packages/docs-content`, `apps/docs-vue2`, `apps/docs-angular`, `apps/docs-serve`) and updated `pnpm-lock.yaml` without touching `pnpm-workspace.yaml` |
| 4 | `nix develop --command pnpm --dir packages/docs-content build` | `0` | Built `packages/docs-content/dist/button.json` (6 blocks) |
| 5 | `nix develop --command pnpm --dir apps/docs-vue2 build` | `0` | `vite build` succeeded in 322ms (`dist/index.html`, CSS 53.08 kB, JS 147.54 kB) |
| 6 | `nix develop --command pnpm --dir apps/docs-angular build` (initial before `tsconfig.json` `@angular/*` path mapping) | `1` | Resolved `@angular/core@22.2.4` inside `library/angular/node_modules`; fixed via standard `tsconfig.json` `paths` `"@angular/*": ["./node_modules/@angular/*"]` |
| 7 | `nix develop --command pnpm --dir apps/docs-angular build` | `0` | `tailwindcss` (`prebuild`, 382ms) + `ng build` (6751ms, Initial Total 331.13 kB / 81.43 kB transfer) |
| 8 | `nix develop --command sh -c 'cd apps/docs-serve && qa web run --url http://127.0.0.1:4326 --serve "node server.mjs --host 127.0.0.1 --port 4326" --grep vue2 --screenshots on'` | `0` | `PASS vue2 (9672ms)` — native DOM (0 iframes), button click handler, code visible, Toast top-right viewport, AlertDialog viewport cover + scroll lock + focus trap + Escape close + focus restore, toggle to `/angular/components/button`, fullscreen route `/vue2/scenarios/button/basic`, `anoa errors` & `anoa console` clean |
| 9 | `nix develop --command sh -c 'cd apps/docs-serve && qa web run --url http://127.0.0.1:4326 --serve "node server.mjs --host 127.0.0.1 --port 4326" --grep angular --screenshots on'` | `0` | `PASS angular (9670ms)` — native DOM (0 iframes), button click handler, code visible, Toast top-right viewport, AlertDialog viewport cover + scroll lock + focus trap + Escape close + focus restore, toggle to `/vue2/components/button`, fullscreen route `/angular/scenarios/button/basic`, `anoa errors` & `anoa console` clean |

---

## 6. Screenshot & Evidence Paths

All screenshots and clean browser logs are saved under `apps/docs-serve/.qa/out/`:

- Vue 2.7 component page (`/vue2/components/button`): `apps/docs-serve/.qa/out/vue2-components-button.png`
- Vue 2.7 full-screen scenario (`/vue2/scenarios/button/basic`): `apps/docs-serve/.qa/out/vue2-scenario-fullscreen.png`
- Vue 2.7 final flow screenshot: `apps/docs-serve/.qa/out/vue2.png`
- Vue 2.7 error & console logs: `apps/docs-serve/.qa/out/vue2.errors.json`, `apps/docs-serve/.qa/out/vue2.console.json` (`"count": 0`)
- Angular 14.2 component page (`/angular/components/button`): `apps/docs-serve/.qa/out/angular-components-button.png`
- Angular 14.2 full-screen scenario (`/angular/scenarios/button/basic`): `apps/docs-serve/.qa/out/angular-scenario-fullscreen.png`
- Angular 14.2 final flow screenshot: `apps/docs-serve/.qa/out/angular.png`
- Angular 14.2 error & console logs: `apps/docs-serve/.qa/out/angular.errors.json`, `apps/docs-serve/.qa/out/angular.console.json` (`"count": 0`)
