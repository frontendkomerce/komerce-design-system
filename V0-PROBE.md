# V0 Probe Report — Self-Contained CSS Contract (`prefix(kd)`, `px` Units, Unlayered + `@layer komerce`, `[data-kd]` Scoped Reset)

## 0. Phase 0 — `a11y-audit.mjs` Per-Call CDP Timeout (R14)

### Root Cause & Fix
`apps/docs/scripts/a11y-audit.mjs` previously awaited `fetch('/json/new?...')`, `ws.addEventListener('open')`, and `send('Runtime.evaluate', { awaitPromise: true })` without any timeout or WebSocket close rejection handler. If a page navigation or in-page promise (`axe.run`) never settled, the process hung indefinitely until killed by the outer 50-minute harness timeout.

- Added `withTimeout(promise, ms, label, onTimeout)` (default `20000ms`, configurable via `KD_CDP_TIMEOUT_MS`) wrapping:
  1. Chrome DevTools startup (`launchChrome`)
  2. Tab creation / navigation (`PUT /json/new?...` with `AbortController`)
  3. CDP WebSocket connection open + pending call rejection on unexpected `close`
  4. Every `Runtime.evaluate` call (`send('Runtime.evaluate', ..., targetLabel)`), failing with an error that names both the component and target (`CDP timed out after <ms>ms (Runtime.evaluate for <Component> [<Target>])`)
  5. Tab teardown (`GET /json/close/...`)
- Updated `auditPage` so initial page/navigation timeouts are caught and recorded under `{ [name]: { [page]: { error } } }`, counted as `blocking` by `summarize()`, and cause `--enforce` to exit with code `1`.

### Regression Test (`apps/docs/scripts/a11y-audit.test.mjs`)
- **On old code (before fix)**:
  ```text
  ▶ a11y-audit CDP per-call timeout (R14)
    ✖ fails fast naming the component and target when Runtime.evaluate never resolves (6017.110292ms)
      Error: a11y-audit.mjs hung beyond 6000ms (hang-evaluate)
    ✖ fails fast naming the component when tab navigation never resolves (6012.475833ms)
      Error: a11y-audit.mjs hung beyond 6000ms (hang-navigation)
  ℹ tests 2 | pass 0 | fail 2
  ```
- **On new code (after fix)**:
  ```text
  ▶ a11y-audit CDP per-call timeout (R14)
    ✔ fails fast naming the component and target when Runtime.evaluate never resolves (4755.518334ms)
    ✔ fails fast naming the component when tab navigation never resolves (574.933333ms)
  ℹ tests 2 | pass 2 | fail 0
  ```
- **Full `nix develop --command make audit` run**:
  ```text
  [a11y-audit] 41 components, 0 blocking (serious/critical or error). Report: /Users/dwlhm/komerce/supernova-v0/var/audit/a11y.json
  ```
  Completed with exit code `0`.

---

## 1. Phase 1.1 — Self-Contained CSS with Tailwind v4 `prefix(kd)` (No Preflight)

### Approach
Without modifying `src/components/*.lite.tsx` or `library/*`, `apps/docs-vue2/scripts/build-v0-probe.mjs` creates a temporary prefixed copy of `Button`, `Checkbox` (`Checkbox.vue` + `CheckboxView.vue`), and `AlertDialog` (`AlertDialog.vue` + `AlertDialogView.vue`) in `apps/docs-vue2/src/probe-v0/components/` and compiles `apps/docs-vue2/src/probe-v0/styles.css` using Tailwind v4 CLI (`@tailwindcss/cli` 4.3.5):

```css
@import "tailwindcss/theme.css" prefix(kd);
/* [data-kd] scoped reset + .dark --kd-* overrides */
@import "tailwindcss/utilities.css" prefix(kd) source(none);
@source "./components";
/* semantic @theme tokens + px @theme overrides */
```

Importing `tailwindcss/theme.css` and `tailwindcss/utilities.css` directly (instead of `@import "tailwindcss"`) omits Tailwind's global Preflight (`tailwindcss/preflight.css`).

### Output `--kd-*` Theme Variables (`:root, :host`)
```css
:root, :host {
  --kd-spacing: 4px;
  --kd-container-lg: 512px;
  --kd-text-xs: 12px;
  --kd-text-xs--line-height: calc(1 / 0.75);
  --kd-text-sm: 14px;
  --kd-text-sm--line-height: calc(1.25 / 0.875);
  --kd-text-base: 16px;
  --kd-text-base--line-height: calc(1.5 / 1);
  --kd-text-xl: 20px;
  --kd-text-xl--line-height: calc(1.75 / 1.25);
  --kd-font-weight-medium: 500;
  --kd-font-weight-semibold: 600;
  --kd-radius-xl: 12px;
  --kd-shadow-xs: 0px 1px 2px 0px rgba(0, 0, 0, 0.05);
  --kd-shadow-lg: 0px 10px 15px -3px rgba(0, 0, 0, 0.1), 0px 4px 6px -4px rgba(0, 0, 0, 0.1);
  --kd-default-transition-duration: 150ms;
  --kd-default-transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  --kd-radius: 4px;
  --kd-color-background-default: rgb(255, 255, 255);
  --kd-color-background-interactive: rgb(229, 229, 229);
  --kd-color-background-muted: rgb(245, 245, 245);
  --kd-color-border-default: rgb(229, 229, 229);
  --kd-color-destructive-background: rgb(220, 38, 38);
  --kd-color-destructive-hover: rgb(190, 18, 60);
  --kd-color-destructive-pressed: rgb(159, 18, 57);
  --kd-color-focus-ring-error: rgb(253, 164, 175);
  --kd-color-focus-ring-primary: rgb(255, 176, 136);
  --kd-color-foreground-default: rgb(10, 10, 10);
  --kd-color-foreground-muted: rgb(115, 115, 115);
  --kd-color-ghost-default: rgba(255, 255, 255, 0);
  --kd-color-ghost-hover: rgba(0, 0, 0, 0.05);
  --kd-color-kd-primary-foreground: rgb(255, 255, 255);
  --kd-color-kd-secondary-foreground: rgb(23, 23, 23);
  --kd-color-overlay-backdrop: rgba(0, 0, 0, 0.6);
  --kd-color-primary-border-emphasis: rgb(255, 138, 76);
  --kd-color-primary-default: rgb(229, 85, 20);
  --kd-color-primary-hover: rgb(168, 62, 16);
  --kd-color-primary-muted: rgb(204, 75, 18);
  --kd-color-primary-on-surface: rgb(77, 29, 8);
  --kd-color-primary-pressed: rgb(122, 46, 12);
  --kd-color-primary-subtle: rgb(255, 232, 217);
  --kd-color-secondary-default: rgb(245, 245, 245);
  --kd-color-secondary-hover: rgb(250, 250, 250);
  --kd-radius-kd-lg: 8px;
  --kd-radius-kd-md: 6px;
  --kd-radius-kd-xl: 12px;
}
```

### Output Selectors (Base, Hover/Focus/Active/Disabled/Peer, `data-*` & `aria-*` Variants)
```css
.kd\:flex {
  display: flex;
}
.kd\:inline-flex {
  display: inline-flex;
}
.kd\:h-9 {
  height: calc(var(--kd-spacing) * 9);
}
.kd\:max-w-lg {
  max-width: var(--kd-container-lg);
}
.kd\:rounded-kd-lg {
  border-radius: var(--kd-radius-kd-lg);
}
.kd\:bg-primary-default {
  background-color: var(--kd-color-primary-default);
}
.kd\:text-sm {
  font-size: var(--kd-text-sm);
  line-height: var(--tw-leading, var(--kd-text-sm--line-height));
}
@media (hover: hover) {
  .kd\:group-hover\/col\:visible:is(:where(.kd\:group\/col):hover *) {
    visibility: visible;
  }
  .kd\:hover\:bg-primary-hover:hover {
    background-color: var(--kd-color-primary-hover);
  }
}
.kd\:peer-focus-visible\:ring-2:is(:where(.kd\:peer):focus-visible ~ *) {
  --tw-ring-shadow: var(--tw-ring-inset, ) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow);
}
.kd\:focus-visible\:ring-focus-ring-primary:focus-visible {
  --tw-ring-color: var(--kd-color-focus-ring-primary);
}
.kd\:active\:scale-\[0\.97\]:active {
  scale: 0.97;
}
.kd\:disabled\:cursor-not-allowed:disabled {
  cursor: not-allowed;
}
.kd\:aria-checked\:border-primary-default[aria-checked="true"] {
  border-color: var(--kd-color-primary-default);
}
.kd\:aria-checked\:bg-primary-default[aria-checked="true"] {
  background-color: var(--kd-color-primary-default);
}
.kd\:aria-selected\:bg-background-muted[aria-selected="true"] {
  background-color: var(--kd-color-background-muted);
}
.kd\:data-\[dragging\=true\]\:border-primary-default[data-dragging="true"] {
  border-color: var(--kd-color-primary-default);
}
.kd\:data-\[dragging\=true\]\:bg-primary-subtle[data-dragging="true"] {
  background-color: var(--kd-color-primary-subtle);
}
.kd\:data-\[side\=top\]\:flex-col[data-side="top"] {
  flex-direction: column;
}
.kd\:data-\[side\=bottom\]\:flex-col-reverse[data-side="bottom"] {
  flex-direction: column-reverse;
}
@media (prefers-reduced-motion: reduce) {
  .kd\:motion-reduce\:transition-none {
    transition-property: none;
  }
}
```

---

## 2. Phase 1.2 — `px` Units Independent of Host `html` `font-size` (Q6)

### How `rem` Is Eliminated at the Source
In Tailwind v4's `tailwindcss/theme.css`, all `rem` values originate from 5 theme namespaces:
1. `--spacing: 0.25rem` (used by all spacing, sizing, inset, gap, padding, and margin utilities via `calc(var(--kd-spacing) * N)`)
2. `--text-xs` .. `--text-9xl` (`0.75rem` .. `8rem`)
3. `--radius` (`0.25rem`) and `--radius-xs` .. `--radius-4xl` (`0.125rem` .. `2rem`)
4. `--container-3xs` .. `--container-7xl` (`16rem` .. `80rem`, used by `max-w-lg`, `max-w-md`, `max-w-xs`, etc.)
5. `--breakpoint-sm` .. `--breakpoint-2xl` (`40rem` .. `96rem`)

Overriding those 5 groups in `@theme` with their `16px`-calibrated `px` values eliminates every `rem` directly in Tailwind v4's compiler without PostCSS `rem → px` regex rewriting:

```css
@theme {
  --spacing: 4px;
  --breakpoint-sm: 640px;
  --breakpoint-md: 768px;
  --breakpoint-lg: 1024px;
  --breakpoint-xl: 1280px;
  --breakpoint-2xl: 1536px;
  --container-3xs: 256px;
  --container-2xs: 288px;
  --container-xs: 320px;
  --container-sm: 384px;
  --container-md: 448px;
  --container-lg: 512px;
  --container-xl: 576px;
  --container-2xl: 672px;
  --container-3xl: 768px;
  --container-4xl: 896px;
  --container-5xl: 1024px;
  --container-6xl: 1152px;
  --container-7xl: 1280px;
  --text-xs: 12px;
  --text-sm: 14px;
  --text-base: 16px;
  --text-lg: 18px;
  --text-xl: 20px;
  --text-2xl: 24px;
  --text-3xl: 30px;
  --text-4xl: 36px;
  --text-5xl: 48px;
  --text-6xl: 60px;
  --text-7xl: 72px;
  --text-8xl: 96px;
  --text-9xl: 128px;
  --radius: 4px;
  --radius-xs: 2px;
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
  --radius-xl: 12px;
  --radius-2xl: 16px;
  --radius-3xl: 24px;
  --radius-4xl: 32px;
}
```

### Verification Numbers
- 3-component probe (`apps/docs-vue2/src/probe-v0/styles.css`, `20,437` bytes): **`0` occurrences of `rem`** (`/\brem\b/g` matches = `0`).
- Full 85-component + 15-example + 2-icon scan (`50,436` bytes): **`0` occurrences of `rem`** (`/\brem\b/g` matches = `0`).

---

## 3. Phase 1.3 — Unlayered `styles.css` and Layered `styles.layer.css` (`@layer komerce`)

### Why Unlayered by Default
In CSS Cascade Layers (MDN `@layer`), normal unlayered declarations always override normal layered declarations regardless of selector specificity. Because Bootstrap 4 Reboot (`button`, `label`, `h2`, `p`, `a`) is unlayered, any utility inside `@layer utilities` or `@layer komerce` loses to Bootstrap Reboot's bare tag rules (`0,0,1`).

### How Both Variants Are Emitted Without Breaking Variant Ordering
- `tailwindcss/index.css` wraps `@theme` in `@layer theme` and `@tailwind utilities` in `@layer utilities`.
- `tailwindcss/theme.css` and `tailwindcss/utilities.css` do **not** wrap their contents in `@layer`.
- Therefore:
  1. **Unlayered `styles.css`** (`20,437` bytes, `0` `@layer` blocks):
     ```css
     @import "tailwindcss/theme.css" prefix(kd);
     /* [data-kd] scoped reset + .dark variables */
     @import "tailwindcss/utilities.css" prefix(kd) source(none);
     @source "./components";
     ```
     Followed by unwrapping the single trailing `@layer properties { @supports ... }` fallback block so `@layer` count is `0`.
  2. **Layered `styles.layer.css`** (`21,686` bytes, wrapped in `@layer komerce`):
     ```css
     @import "tailwindcss/theme.css" layer(komerce) prefix(kd);
     @layer komerce {
       /* [data-kd] scoped reset + .dark variables */
     }
     @import "tailwindcss/utilities.css" layer(komerce) prefix(kd) source(none);
     @source "./components";
     ```
     Tailwind v4 natively emits `:root, :host`, the scoped reset, and all utility rules inside `@layer komerce { ... }` in the exact same AST/variant order while keeping top-level `@property --tw-*` declarations outside `@layer` (as required by the CSS Properties and Values API spec).

---

## 4. Phase 1.4 — Scoped Reset (`[data-kd]`) Instead of Global Preflight

### Selector & Specificity Design
Each component root element carries `data-kd` (including portaled roots like `AlertDialog`'s `<div data-kd data-modal-layer ...>` so portals attached to `document.body` remain self-scoped without consumer wrappers).

1. **Base element & descendant resets — specificity `(0, 1, 0)`**:
   Using `[data-kd]:where(...)` and `[data-kd] :where(...)` keeps specificity at exact **`(0, 1, 0)`**:
   - Beats Bootstrap 4.6 Reboot element selectors (`h1..h6`, `p`, `label`, `button`, `input`, `a`, `svg`, `img`, `table`, `th`, `caption`, `hr`, `ol`, `ul`, `dl`, `pre`, `code`, `blockquote`, `figure`, `legend`, `fieldset`) which have specificity **`(0, 0, 1)`** (even if `bootstrap.css` is loaded *after* `styles.css`).
   - Loses to every `.kd\:*` utility class (specificity **`(0, 1, 0)`**, placed *after* the reset in `styles.css`), whether the utility is on the `[data-kd]` root or on a descendant element.
2. **Root vs. descendant form-control split (critical finding)**:
   When `<button data-kd>` or `<label data-kd>` is the component root itself, its parent is the host DOM (`<body>`). If `[data-kd]:where(button)` set `font: inherit; color: inherit;`, it would overwrite `[data-kd]`'s own `font-family: var(--kd-font-body)`, `font-size: 16px`, `line-height: 1.5`, and `color: var(--kd-color-foreground-default)` with the host's `body` font and color!
   - `[data-kd]` sets the canonical DS typography baseline (`font-family: var(--kd-font-body, ...)`, `font-size: 16px`, `font-weight: 400`, `line-height: 1.5`, `color: var(--kd-color-foreground-default)`, `text-align: left`).
   - `[data-kd]:where(button, input, select, optgroup, textarea)` (root form control) resets `border-radius: 0; background-color: transparent; opacity: 1; letter-spacing: normal;` **without** `font: inherit; color: inherit;`.
   - `[data-kd] :where(button, input, select, optgroup, textarea)` (descendant form control) sets `font: inherit; color: inherit; letter-spacing: inherit; border-radius: 0; background-color: transparent; opacity: 1;` so it inherits from its `[data-kd]` root.
3. **Bootstrap Reboot pseudo-class resets — specificity `(0, 2, 0)`**:
   Bootstrap 4.6 Reboot includes two pseudo-class rules with specificity **`(0, 1, 1)`**:
   - `a:hover { color: #0056b3; text-decoration: underline; }` `(0, 1, 1)`
   - `button:focus { outline: 1px dotted; outline: 5px auto -webkit-focus-ring-color; }` `(0, 1, 1)`
   Placing the tag inside `:where()` and keeping the pseudo-class outside:
   - `[data-kd]:where(a):hover, [data-kd] :where(a):hover { color: inherit; text-decoration: inherit; }` → **`(0, 2, 0)`** (beats Bootstrap `a:hover` `0,1,1`, loses to `.kd\:hover\:*:hover` `0,2,0` after it).
   - `[data-kd]:where(button):focus, [data-kd] :where(button):focus { outline: none; }` → **`(0, 2, 0)`** (beats Bootstrap `button:focus` `0,1,1`, loses to `.kd\:focus\:*:focus` `0,2,0` after it).

---

## 5. Phase 1.5 — Hostile-Host Verification in `apps/docs-vue2`

### Setup (`apps/docs-vue2`)
- **Clean route (`/vue2/probe/clean`)**:
  Removes app global CSS, loads **only** `apps/docs-vue2/src/probe-v0/styles.css` (`html { font-size: 16px }`).
- **Hostile route (`/vue2/probe/hostile`)**:
  Removes app global CSS, loads:
  1. `bootstrap-4.css` (`198,134` bytes — Bootstrap 4 Reboot + components + `!important` utilities from `my-komerce-id`)
  2. `tailwind-v2-utilities.css` (`539,901` bytes — Tailwind v2.2.17 base & variant utilities from `my-komerce-id`)
  3. `html { font-size: 14px; }` (Vuexy root font size)
  4. `apps/docs-vue2/src/probe-v0/styles.css` (`20,437` bytes)
- **Rendered components (`19` `[data-kd]` roots, `92` DOM elements)**:
  - `Button`: 10 instances covering `primary`, `secondary`, `outline`, `ghost`, `destructive`, `link`, `large` (with left + right SVG icons), `small` + `round`, `mini`, and `disabled`.
  - `Checkbox`: 6 instances covering `unchecked`, `checked` (with hidden `<input type="hidden" name="agree">`), `indeterminate` (`aria-checked="mixed"`), `small`, `large` + `label-position="left"`, and `disabled`.
  - `AlertDialog`: 3 instances covering `inline` default, `inline` destructive, and `inline=false` **portaled modal** (`openModalLayer` appended directly to `document.body`).

### Computed Style Comparison Results (`node apps/docs-vue2/scripts/verify-hostile-host.mjs`)
Every element (`92` elements) was compared across `47` computed CSS properties (`display`, `position`, `boxSizing`, `width`, `height`, `minWidth`, `minHeight`, `maxWidth`, `flexDirection`, `alignItems`, `justifyContent`, `gap`, `rowGap`, `columnGap`, `flexShrink`, `zIndex`, `fontFamily`, `fontSize`, `fontWeight`, `lineHeight`, `letterSpacing`, `textAlign`, `textDecorationLine`, `textTransform`, `userSelect`, `color`, `backgroundColor`, `opacity`, `fill`, `stroke`, `borderTopLeftRadius`, `borderTopRightRadius`, `borderBottomRightRadius`, `borderBottomLeftRadius`, `paddingTop/Right/Bottom/Left`, `marginTop/Right/Bottom/Left`, `borderTop/Right/Bottom/LeftWidth`, `borderTop/Right/Bottom/LeftStyle`, `borderTop/Right/Bottom/LeftColor`, `boxShadow`, `outlineStyle`, `outlineWidth`, `cursor`) plus `getBoundingClientRect()` (`width × height`) = **`4,416` property comparisons**:

| Scenario | Diff Count (out of 4,416) | Key Failing Properties / Why |
|---|---:|---|
| **V0 Contract (`styles.css` after Bootstrap 4 + TW2 + `html: 14px`)** | **`0`** | Identical box, font, colors, radius, padding, margin, border, shadow, outline, and cursor across all 92 elements (including portaled `AlertDialog`). |
| **V0 Contract (`styles.css` loaded *before* Bootstrap 4 + TW2 + `html: 14px`)** | **`0`** | Still `0` diffs because `[data-kd]` reset (`0,1,0` / `0,2,0`) and `.kd\:*` utilities (`0,1,0`+) out-specify Bootstrap Reboot (`0,0,1` / `0,1,1`). |
| **Ablation 1: Without `[data-kd]` Scoped Reset (keeping `prefix(kd)` + `px` `@theme`)** | **`785`** | `Button` inherits Bootstrap `body` font-family, UA `border-style: outset`, `text-align: center`; `Checkbox` `<label>` gets Bootstrap `margin-bottom: 7px` (`0.5rem`); `AlertDialog` `<h2>` gets `margin-bottom: 7px`, `<p>` gets `margin-bottom: 14px` (`1rem`), close/action `<button>` gets UA `padding: 1px 6px` & `border: 2px outset`. |
| **Ablation 2: Layered (`@layer komerce`) against unlayered Bootstrap 4 Reboot** | **`155`** | Unlayered Bootstrap `label { display: inline-block; margin-bottom: 0.5rem }`, `h2 { font-size: 2rem; line-height: 1.2; font-weight: 500 }`, `p { margin-bottom: 1rem }`, `button { border-radius: 0 }` override layered `.kd\:*` utilities regardless of specificity. |

---

## 6. What Still Leaks (or Requires Guarding) and Why

1. **Dark Mode Token Variable Prefix Mismatch (`tokens.css` vs `@theme` with `prefix(kd)`)**:
   - **Why**: With `prefix(kd)`, Tailwind v4 emits `@theme` variables as `--kd-color-*` and utilities reference `var(--kd-color-*)`. Currently `src/tokens/tokens.css` defines `.dark { --color-primary-default: ... }` without `--kd-`.
   - **Resolution**: `styles.css` (and `tokens.css`) must emit `--kd-color-*` inside `.dark` (verified in `build-v0-probe.mjs`).
2. **`tailwind-merge` Custom `rounded-kd-*` Class Group**:
   - **Why**: `extendTailwindMerge({ prefix: 'kd' })` alone does not know that `kd:rounded-kd-{xs,sm,md,lg,xl,2xl}` belongs to the `rounded` group, so `cn('kd:rounded-kd-lg', 'kd:rounded-full')` leaves both classes in the DOM.
   - **Resolution**: Configure `extendTailwindMerge({ prefix: 'kd', extend: { classGroups: { rounded: [{ 'rounded-kd': ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] }] } } })` in `core-a11y.ts`.
3. **Bootstrap 4 Reboot `[type="button"]:not(:disabled)` (`0,2,0`) & `[role="button"]` (`0,1,0`)**:
   - **Why**: Bootstrap Reboot defines `button:not(:disabled), [type="button"]:not(:disabled) { cursor: pointer; }` (`0,2,0`) and `[role="button"] { cursor: pointer; }` (`0,1,0`). All `<button>` elements in `src/components/*.lite.tsx` pass native `disabled={props.disabled}` when disabled (so `:not(:disabled)` does not match), **except** non-button interactive elements like `ChartLegendItem` (`<div role="button">`). If `bootstrap.css` is loaded *after* `styles.css`, `[role="button"]` (`0,1,0`) ties with `.kd\:cursor-not-allowed` (`0,1,0`).
   - **Resolution**: Add `[data-kd]:where([role="button"]), [data-kd] :where([role="button"]) { cursor: inherit; }` or ensure disabled `[role="button"]` uses `aria-disabled="true"` with `kd:aria-disabled:cursor-not-allowed` (`0,2,0`).
4. **Host Descendant Element Selectors with Specificity `>= (0, 1, 1)` (e.g. Vuexy `.card-body p`, `.table th`, `.table td`)**:
   - **Why**: Our reset (`0,1,0`) and single-class utilities (`.kd\:p-4` at `0,1,0`) beat bare element selectors (`0,0,1`), but a host rule like `.table td { padding: 0.72rem 2rem; }` (`0,1,1`) has higher specificity than `.kd\:px-4` (`0,1,0`) if a DS `TableBodyCell` (`<td>`) is placed inside a host `<table class="table">`.
   - **Resolution**: As long as consumer tables use DS `<Table>` (not Bootstrap's `class="table"`), `.table td` never matches. `komerce check-consumer` (V5) should forbid mixing Bootstrap component classes (`table`, `btn`, `card`, `form-control`) onto DS components.
5. **Shared `--tw-*` Internal Composition Variables on the Same Element**:
   - **Why**: Tailwind v4 `prefix(kd)` prefixes theme variables (`--kd-*`) and class selectors (`.kd\:*`), but still uses `--tw-ring-*`, `--tw-shadow-*`, `--tw-border-style`, `--tw-outline-style` for internal rule composition. Because Tailwind v4 declares `@property --tw-* { inherits: false }`, host `--tw-*` variables on ancestor elements do **not** inherit into `[data-kd]` elements. They only collide if a consumer attaches an unprefixed Tailwind v2 utility (e.g. `class="shadow transform"`) onto the **same** DOM node as a `kd:*` class.
   - **Resolution**: Consumer `className` overrides passed to DS components must use `kd:*` classes (enforced by V5 `komerce check-consumer`).
6. **Webfont Loading (`Plus Jakarta Sans`)**:
   - **Why**: `--kd-font-body` references `"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`, but `styles.css` does not embed `@font-face` rules. If a host app does not load Plus Jakarta Sans from Google Fonts / local assets, it falls back to the system sans-serif stack.

---

## 7. Codemod Plan & Full Inventory of Class Sources (Do Not Start Yet)

### 7.1 Full List of Class Sources to Codemod

| # | Source Area | Files | Exact Counts & Locations | Codemod Action |
|---|---|---:|---|---|
| 1 | **Component sources (`src/components/*.lite.tsx`)** | `83` | • `316` static `class="..."` attributes<br>• `241` dynamic `class={...}` attributes (`236` `class={cn(...)}`, `5` non-`cn`: `AlertDialog.lite.tsx:31`, `ChartGauge.lite.tsx:30`, `ChartLine.lite.tsx:41`, `ChartPie.lite.tsx:36`, `ChartRadar.lite.tsx:42`)<br>• `253` `cn(...)` calls<br>• `39` `cva(...)` calls across `19` files<br>• `8` non-empty `*Class*` prop/default values (`ChartBar.lite.tsx:60`, `ChartFunnel.lite.tsx:45`, `ChartHorizontalBar.lite.tsx:33,58`, `ChartLegendItem.lite.tsx:18`, `ChartLine.lite.tsx:23`, `ChartPie.lite.tsx:20`, `ChartWaterfall.lite.tsx:48`) | 1. Add `data-kd` to each component root element (including portaled overlay roots).<br>2. Prefix every Tailwind utility token in static `class="..."`, `cn(...)`, `cva(...)`, ternary expressions, and default `*Class*` props with `kd:` (e.g. `hover:bg-primary-hover` → `kd:hover:bg-primary-hover`). |
| 2 | **Icon sources (`src/icons/*.lite.tsx`)** | `2` | • `IconPlaceholder.lite.tsx:23` (`cn('inline-block shrink-0 text-foreground-muted', props.className)`)<br>• `IconTruckDelivery.lite.tsx:25` (`cn('inline-block shrink-0 text-foreground-default', props.className)`) | Add `data-kd` to root `<svg>` and prefix class tokens with `kd:`. |
| 3 | **Compound examples (`src/examples/*Example.lite.tsx`)** | `15` | • `51` static `class="..."` attributes<br>• `4` `cn(...)` calls (`StepperExample.lite.tsx:18,32,46`, etc.)<br>• `11` non-empty `className`/`colorClass`/`chartClassName` props (`CardExample.lite.tsx:23,37,38,39`, `ChartExample.lite.tsx:72-76`, `ToastExample.lite.tsx:49`, `TopbarExample.lite.tsx:21`) | Prefix all class tokens in `class="..."`, `cn(...)`, and `*Class*` prop values with `kd:`. |
| 4 | **Tier 1 pure logic (`packages/mitosis-compiler/src/core-*.ts` + byte-identical copies in `src/components/core-*.ts`)** | `3` of `25` | • **`core-a11y.ts`**:<br>  - Line 2-6: `cn()` (`twMerge(clsx(inputs))`) → `extendTailwindMerge({ prefix: 'kd', extend: { classGroups: { rounded: [{ 'rounded-kd': ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] }] } } })`<br>  - Line 282: `findOverlayTrigger` `.closest('[data-floating-root], .relative')` → `'[data-floating-root], .kd\\:relative, .relative'`<br>  - Line 510: `handleGridKeyDown` `dialog?.getAttribute?.('class')?.includes('w-max')` (matches `kd:w-max`)<br>• **`core-chart.ts`**:<br>  - Lines 173-176: `SERIES_BG` (`bg-chart-series-1..5`), `SERIES_STROKE` (`stroke-chart-series-1..5`), `SERIES_FILL` (`fill-chart-series-1..5`), `SERIES_TEXT` (`text-chart-series-1..5`)<br>  - Lines 185-239, 265, 292-293, 509, 583, 604-605, 952-955: `resolveSeriesColor`, `buildSharedTooltipData`, `getChartBarState`, `getChartLineState`, `getChartHorizontalBarState`, `getChartWaterfallState` (`kd:bg-*`, `kd:stroke-*`, `kd:fill-*`, `kd:text-*`; accept both `kd:bg-*` and `bg-*` in `.replace(/^(?:kd:)?bg-/, 'kd:fill-')`)<br>• **`core-overlay.ts`**:<br>  - Lines 135-160: `getTooltipPositionClasses` (`bottom-full left-0 mb-1.5 flex-col items-start`, etc.)<br>  - Lines 168-183: `getTooltipDotClasses` (`ml-2`, `mr-2`, `mt-2`, `mb-2`) | Update in `packages/mitosis-compiler/src/core-{a11y,chart,overlay}.ts` and copy byte-for-byte to `src/components/core-{a11y,chart,overlay}.ts`, then regenerate `src/components/utils.ts` via `make build`. |
| 5 | **Compiler adapters (`packages/mitosis-compiler/src/adapter-*.ts`)** | `4` | • `adapter-react.ts:206`: `{ className: 'h-4 w-4 shrink-0' }`<br>• `adapter-svelte.ts:133`: `class="h-4 w-4 shrink-0"`<br>• `adapter-vue2.ts:150`: `class="h-4 w-4 shrink-0"`<br>• `adapter-vue3.ts:119`: `class="h-4 w-4 shrink-0"` | Prefix injected icon-slot classes to `'kd:h-4 kd:w-4 kd:shrink-0'`. (`classes.ts:3 normalizeClass` already strips up to `lastIndexOf(':')`, so `kd:bg-primary-default` validates without changes.) |
| 6 | **Shared motion CSS (`scripts/tokens-motion.css`)** | `1` | • Line 17: `figure [role="img"][data-brushing="true"] .group\/col > div` | Update selector to `.kd\:group\/col` (and scope chart reveal/transition rules under `[data-kd]`). |
| 7 | **Knowledge rules (`src/knowledge.json`)** | `1` | • `24` component rule entries (`Button`, `FAB`, `Toggle`, `InputText`, `InputTextArea`, `Tooltip`, `Table`, `Tabs`, `ToggleGroup`, `Stepper`, `Toast`, `Checkbox`, `Spinner`, `MenuItem`, `MainMenu`, `Sidebar`, `BubbleChat`, `Breadcrumb`, `InputOTP`, `InputFileInput`, `InputFileDropZone`, `InputImageUploader`, `InputDropdown`, `InputMultipleFileUpload`, `Chart`, `DatePicker`, `TimePicker`) containing unprefixed utility class strings | Prefix utility class references in `src/knowledge.json` rules so `komerce inspect` / `komerce regen` preserve the `kd:` contract. |
| 8 | **Docs preview defaults (`apps/docs/.vitepress/theme/components/PreviewDefaults.ts`)** | `1` | • Line 92: `ChartLegend` `items` (`colorClass: 'bg-chart-series-1..3'` → `'kd:bg-chart-series-1..3'`)<br>• Line 112: `Sidebar` `className: 'min-h-[260px] rounded-kd-xl border border-border-default'` → `'kd:min-h-[260px] kd:rounded-kd-xl kd:border kd:border-border-default'`<br>• Line 271: `measurePopoverSpacing` `compRoot.querySelectorAll('[role="dialog"], [role="listbox"], .absolute:not([role="tooltip"]), .kd\\:absolute:not([role="tooltip"])')` | Prefix component prop class strings (`ChartLegend`, `Sidebar`) and support `.kd\:absolute` in `measurePopoverSpacing`. |
| 9 | **Authoring & docgen pipeline (`packages/mitosis-author`, `apps/api`)** | `7` | • `packages/mitosis-author/src/{blueprint.ts,blueprint-tokens.ts,system-prompt.ts,agy-runner.ts,manifest.ts}`<br>• `apps/api/src/app/{author-runner.ts,docgen-chart.ts,docgen-tokens.ts}` | Update blueprint class emission and docgen snippets to emit `kd:`-prefixed classes. |

### 7.2 Build Pipeline & Package Export Plan (Phase 2)
1. In `scripts/compile-library.mjs`:
   - After emitting each target package (`library/{react,vue3,svelte,vue2,angular}/dist`), compile `styles.css` (unlayered) and `styles.layer.css` (`@layer komerce`) into each framework package's `dist/` (and `library/tokens/dist/`).
   - Export `"./styles.css": "./dist/styles.css"` and `"./styles.layer.css": "./dist/styles.layer.css"` in `library/{react,vue3,svelte,vue2,angular}/package.json` with `"sideEffects": ["./dist/*.css"]`.
2. **Guard Test (Q7)** in `scripts/compile-library.test.mjs`:
   - AST/token check over every `src/{components,icons,examples}/*.lite.tsx` and `packages/mitosis-compiler/src/core-*.ts` that fails if any class token in `class="..."`, `cn(...)`, `cva(...)`, or class-returning helper lacks the `kd:` prefix, if any component root lacks `data-kd`, or if `styles.css` contains any `rem` unit or `@layer` rule.

---

## 8. Phase 2 Result

### 8.1 Flaky Test Fix (`apps/docs/scripts/a11y-audit.test.mjs`)
- Separated stage timeouts in `apps/docs/scripts/a11y-audit.mjs` (`KD_CDP_STARTUP_TIMEOUT_MS`, `KD_CDP_NAV_TIMEOUT_MS`, `KD_CDP_EVAL_TIMEOUT_MS`, `KD_AUDIT_SETTLE_MS`) so only the stage under test (`Runtime.evaluate` or tab navigation) receives `300ms` while Chrome DevTools startup retains `20,000ms`.
- Executed `node --test apps/docs/scripts/a11y-audit.test.mjs` **5 consecutive times**: all 5 runs passed (`2 pass, 0 fail`, ~1.1s per run).

### 8.2 Guard Test & `cn()` Merge Test (Red on Old Code → Green on New Code)
- **Red on old code** (`node --test --test-name-pattern="V0" scripts/compile-library.test.mjs`):
  - `V0 cn() merge guard`: failed (`actual: 'kd:rounded-kd-lg kd:rounded-full'`, `expected: 'kd:rounded-full'`).
  - `V0 CSS contract guard`: failed (`Found 4767 unprefixed class tokens (first 20 shown): ['src/components/AlertDialog.lite.tsx:31: "relative"', ...]`).
- **Green after Phase 2 codemod + build**:
  - `V0 cn() merge guard: merges kd: prefixed utilities including rounded-kd-* custom class group` — **PASS** (`0.29ms`).
  - `V0 CSS contract guard: all class tokens in sources use kd: prefix, roots carry data-kd, and packages ship styles.css, styles.layer.css, and fonts.css` — **PASS** (`40.1ms`).

### 8.3 Sources Updated (Items 1–8 of §7.1) & Leak Resolutions (§6)
1. **`.lite.tsx` Sources (`100` files)**:
   - `src/components/*.lite.tsx` (`83` files), `src/icons/*.lite.tsx` (`2` files), and `src/examples/*Example.lite.tsx` (`15` files): every component/icon root carries `data-kd` and every class token in static `class="..."`, `cn(...)`, `cva(...)`, conditional expressions, and `*Class*` default props uses the `kd:` prefix.
2. **Tier 1 Core Helpers (`packages/mitosis-compiler/src/core-{a11y,chart,overlay}.ts` & byte-identical `src/components/core-{a11y,chart,overlay}.ts`)**:
   - `core-a11y.ts`: `extendTailwindMerge({ prefix: 'kd', extend: { classGroups: { rounded: [{ 'rounded-kd': ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] }] } } })` and `.kd\:relative` support in `findOverlayTrigger`.
   - `core-chart.ts`: `kd:bg-*`, `kd:stroke-*`, `kd:fill-*`, `kd:text-*` series classes and prefix-tolerant `resolveSeriesColor`.
   - `core-overlay.ts`: `kd:`-prefixed `getTooltipPositionClasses` and `getTooltipDotClasses`.
3. **Compiler Adapters (`packages/mitosis-compiler/src/adapter-{react,vue3,vue2,svelte}.ts`)**:
   - Injected icon fallback classes updated to `'kd:h-4 kd:w-4 kd:shrink-0'`.
4. **Motion CSS, Knowledge Base & Docs Preview Hosts**:
   - `scripts/tokens-motion.css`: updated to `.kd\:group\/col`.
   - `src/knowledge.json`: added V0 Self-Contained CSS Contract rule to `globalRules`.
   - `apps/docs/.vitepress/theme/components/{PreviewDefaults.ts,IsolatedFrame.vue,FrameworkComponentMount.vue,ReactHost.vue,Vue2Host.vue,SvelteHost.vue,AngularHost.vue}` and `preview-frame.css`: updated to `kd:` classes and imported `library/tokens/dist/styles.css`.
5. **Precompiled Package Styles (`scripts/compile-library.mjs` & `scripts/emit-library-dist.mjs`)**:
   - Emits `dist/styles.css` (unlayered, `0` `rem` matches, `0` `@layer` matches, `[data-kd]` scoped reset including `label { display: inline }`, `[role="button"]` cursor reset, and pseudo-elements outside `:where()`, plus `.dark` `--kd-*` variables), `dist/styles.layer.css` (`@layer komerce`, `0` `rem` matches), and optional `dist/fonts.css` (`Plus Jakarta Sans` `@font-face` rules; `styles.css` loads no external webfonts) into `library/{tokens,react,vue3,svelte,vue2,angular}/dist/` (and root copies for legacy CSS `@import` resolvers like Angular 14 `postcss-import`).
   - Exports `"./styles.css"`, `"./styles.layer.css"`, and `"./fonts.css"` with `"sideEffects": ["./dist/*.css", "./*.css"]` in every `library/*/package.json`.
6. **Consumer Migration (`apps/docs-vue2` & `apps/docs-angular`)**:
   - Removed `@tailwindcss/vite` and `tailwindcss` from `apps/docs-vue2` and removed `@tailwindcss/cli`, `tailwindcss`, `src/tailwind.css`, and the `prebuild` Tailwind script from `apps/docs-angular`.
   - Both consumer apps now only import `@komerce-design/{vue2,angular}/styles.css` and `@komerce-design/{vue2,angular}/fonts.css`.
   - Documented single-import `styles.css`, optional `fonts.css`, and `kd:` `className` override contract in `apps/docs/guide/getting-started.md`.

### 8.4 All-85-Component Hostile-Host Verification (`apps/docs-vue2/scripts/verify-hostile-host.mjs`)
- Rendered all **85 public components** (`83` components + `2` icons) from `@komerce-design/vue2` inside `apps/docs-vue2/src/probe-v0/ProbeHostileView.vue` (`147` `[data-kd]` roots, `1,823` DOM elements, including portaled `AlertDialog` on `document.body`).
- Compared `/vue2/probe/clean` (`html { font-size: 16px }`, only `@komerce-design/vue2/styles.css`) against `/vue2/probe/hostile` (`html { font-size: 14px }` + Bootstrap 4.6 Reboot & `!important` utilities + Tailwind v2.2.17 utilities + `@komerce-design/vue2/styles.css`):
  - `expectedComponentCount`: **`85`**
  - `mountedComponentCount`: **`85`**
  - `missingComponents`: **`[]`**
  - `rootCount`: **`147`**
  - `elementCount`: **`1823`**
  - **`v0DiffCount`: `0`**

### 8.5 Gate Execution Summary & Exit Codes

| Gate Command | Exit Code | Key Output |
|---|---:|---|
| `node --test apps/docs/scripts/a11y-audit.test.mjs` (×5 runs) | `0` | `5/5` consecutive runs passed (`2 pass, 0 fail`) |
| `make check` | `0` | `All checks passed successfully.` (`compile-library.test.mjs` `5/5 pass`, `size-budget` `0 over budget`, all workspace unit tests & typechecks pass) |
| `pnpm --dir apps/docs build` | `0` | `build complete in 12.43s` |
| `make audit` | `0` | `[a11y-audit] 41 components, 0 blocking (serious/critical or error).` |
| `node apps/docs-vue2/scripts/verify-hostile-host.mjs` | `0` | `mountedComponentCount: 85, missingComponents: [], rootCount: 147, elementCount: 1823, v0DiffCount: 0` |
| `pnpm --dir apps/docs-vue2 build` | `0` | `vite build` succeeded in `342ms` (no Tailwind plugin) |
| `pnpm --dir apps/docs-angular build` | `0` | `ng build` succeeded in `3054ms` (no Tailwind `prebuild` or dependency, 0 CSS syntax warnings) |
| `cd apps/docs-serve && qa web run --url http://127.0.0.1:4326 --serve "node server.mjs --host 127.0.0.1 --port 4326" --grep vue2` | `0` | `PASS vue2 (9722ms) — 1/1 flows passed` |
| `cd apps/docs-serve && qa web run --url http://127.0.0.1:4326 --serve "node server.mjs --host 127.0.0.1 --port 4326" --grep angular` | `0` | `PASS angular (9711ms) — 1/1 flows passed` |

