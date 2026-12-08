import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveTokens,
  generateThemeCSS,
  generateTokensCSS,
  generateTokensTS,
  extractTailwindUtilityClasses,
} from '../dist/index.js';

describe('Token Engine (@km-design-system/api)', () => {
  it('resolves aliases, RGBA objects, and DROP_SHADOW arrays into valid CSS values', () => {
    const rawTokens = [
      {
        id: 'tok-base-blue',
        name: 'color/blue/600',
        type: 'color',
        value: { r: 0.145, g: 0.388, b: 0.921, a: 1 },
      },
      {
        id: 'tok-primary',
        name: 'color/primary/default',
        type: 'color',
        value: '',
        aliasTo: 'tok-base-blue',
      },
      {
        id: 'tok-shadow-sm',
        name: 'shadow/sm',
        type: 'shadow',
        value: [
          {
            type: 'DROP_SHADOW',
            color: 'rgba(10, 13, 18, 0.05)',
            offset: { x: 0, y: 1 },
            radius: 2,
            spread: 0,
            visible: true,
          },
        ],
      },
    ];

    const resolved = resolveTokens(rawTokens);
    assert.equal(resolved[0].value, '#2563eb');
    assert.equal(resolved[1].value, '#2563eb');
    assert.equal(resolved[2].value, '0px 1px 2px 0px rgba(10, 13, 18, 0.05)');
    assert.ok(!String(resolved[2].value).includes('map['));
    assert.ok(!String(resolved[2].value).includes('[object Object]'));
  });

  it('excludes reserved Tailwind v4 container sizes (--spacing-sm..2xl) from @theme in theme.css while keeping them in tokens.css', () => {
    const tokens = [
      { id: '1', name: 'spacing/sm', type: 'spacing', value: '8px' },
      { id: '2', name: 'spacing/md', type: 'spacing', value: '16px' },
      { id: '3', name: 'spacing/2xl', type: 'spacing', value: '32px' },
      { id: '4', name: 'spacing/button-gap', type: 'spacing', value: '8px' },
      { id: '5', name: 'color/primary/default', type: 'color', value: '#2563eb' },
    ];

    const themeCSS = generateThemeCSS(tokens);
    const tokensCSS = generateTokensCSS(tokens);
    const tokensTS = generateTokensTS(tokens);

    assert.ok(!themeCSS.includes('--spacing-sm:'));
    assert.ok(!themeCSS.includes('--spacing-md:'));
    assert.ok(!themeCSS.includes('--spacing-2xl:'));
    assert.ok(themeCSS.includes('--spacing-button-gap: 8px;'));
    assert.ok(themeCSS.includes('--color-primary-default: #2563eb;'));

    // tokens.css (:root) retains all custom properties
    assert.ok(tokensCSS.includes('--spacing-sm: 8px;'));
    assert.ok(tokensCSS.includes('--spacing-2xl: 32px;'));
    assert.ok(tokensTS.includes('"spacing-2xl": "32px"'));
  });

  it('normalizes Figma percentage opacity floats (50 -> 0.5) and font-weight names (Medium -> 500) so Tailwind v4 @theme utilities work', () => {
    const tokens = [
      { id: '1', name: 'Primitive/opacity/50', type: 'float', value: 50 },
      { id: '2', name: 'Semantic/opacity/disabled', type: 'float', value: 50 },
      { id: '3', name: 'Primitive/opacity/100', type: 'float', value: 100 },
      { id: '4', name: 'font/weight/medium', type: 'font', value: 'Medium' },
      { id: '5', name: 'font/weight/semibold', type: 'font', value: 'SemiBold' },
      { id: '6', name: 'font/line-height/24', type: 'font', value: 24 },
    ];

    const themeCSS = generateThemeCSS(tokens);
    assert.ok(themeCSS.includes('--opacity-50: 0.5;'));
    assert.ok(themeCSS.includes('--opacity-disabled: 0.5;'));
    assert.ok(themeCSS.includes('--opacity-100: 1;'));
    assert.ok(themeCSS.includes('--font-weight-medium: 500;'));
    assert.ok(themeCSS.includes('--font-weight-semibold: 600;'));
    assert.ok(themeCSS.includes('--font-line-height-24: 24px;'));
  });

  it('formats font family tokens with safe fallback font stacks in theme.css and tokens.css', () => {
    const tokens = [
      { id: '1', name: '🌱 Semantic/typography/body', type: 'font', value: 'Plus Jakarta Sans' },
      { id: '2', name: '🌱 Semantic/typography/headings', type: 'font', value: 'Plus Jakarta Sans' },
    ];

    const themeCSS = generateThemeCSS(tokens);
    const tokensCSS = generateTokensCSS(tokens);
    const expected = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    assert.ok(themeCSS.includes(`--font-body: ${expected};`));
    assert.ok(themeCSS.includes(`--font-headings: ${expected};`));
    assert.ok(tokensCSS.includes(`--font-body: ${expected};`));
    assert.ok(tokensCSS.includes(`--font-headings: ${expected};`));
  });

  it('extracts deterministic Tailwind utility classes and state variants', () => {
    const tokens = [
      { id: '1', name: 'color/primary/default', type: 'color', value: '#2563eb' },
      { id: '2', name: 'borderRadius/md', type: 'borderRadius', value: '6px' },
    ];

    const classes = extractTailwindUtilityClasses(tokens);
    assert.ok(classes.includes('bg-primary-default'));
    assert.ok(classes.includes('hover:bg-primary-default'));
    assert.ok(classes.includes('text-primary-default'));
    assert.ok(classes.includes('rounded-kd-md'));
  });

  it('emits both :root (Light Mode) and .dark (Dark Mode) in tokens.css directly from Figma valuesByMode', () => {
    const tokens = [
      {
        id: '1',
        name: '🌱 Semantic/colors/secondary/default',
        type: 'color',
        value: 'rgb(245, 245, 245)',
        valuesByMode: {
          '2021:3': 'rgb(245, 245, 245)',
          '2588:1': 'rgb(38, 38, 38)',
        },
      },
      {
        id: '2',
        name: '🌱 Semantic/colors/secondary/foreground',
        type: 'color',
        value: 'rgb(23, 23, 23)',
        valuesByMode: {
          '2021:3': 'rgb(23, 23, 23)',
          '2588:1': 'rgb(245, 245, 245)',
        },
      },
      {
        id: '3',
        name: '🌱 Semantic/colors/secondary/hover',
        type: 'color',
        value: 'rgb(250, 250, 250)',
        valuesByMode: {
          '2021:3': 'rgb(250, 250, 250)',
          '2588:1': 'rgb(64, 64, 64)',
        },
      },
    ];

    const tokensCSS = generateTokensCSS(tokens);
    assert.ok(tokensCSS.includes(':root {\n  --color-kd-secondary-foreground: rgb(23, 23, 23);'));
    assert.ok(tokensCSS.includes('  --color-secondary-default: rgb(245, 245, 245);'));
    assert.ok(tokensCSS.includes('.dark {\n  color-scheme: dark;'));
    assert.ok(tokensCSS.includes('  --color-secondary-default: rgb(38, 38, 38);'));
    assert.ok(tokensCSS.includes('  --color-kd-secondary-foreground: rgb(245, 245, 245);'));
    assert.ok(tokensCSS.includes('  --color-secondary-hover: rgb(64, 64, 64);'));
  });

  it('generator test: namespaces reserved shadcn color names and radius scale (xs..2xl) with kd-, keeps non-reserved names unchanged, and omits --radius-none/--radius-full', () => {
    const reservedColors = [
      'background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground',
      'primary', 'primary-foreground', 'secondary', 'secondary-foreground', 'muted', 'muted-foreground',
      'accent', 'accent-foreground', 'destructive', 'destructive-foreground', 'border', 'input', 'ring',
      'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5',
      'sidebar', 'sidebar-foreground', 'sidebar-primary', 'sidebar-primary-foreground',
      'sidebar-accent', 'sidebar-accent-foreground', 'sidebar-border', 'sidebar-ring',
    ];
    const nonReservedColors = ['primary-default', 'foreground-default', 'border-default', 'chart-series-1', 'secondary-hover'];
    const radiusScale = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];

    const tokens = [
      ...reservedColors.map((name, i) => ({
        id: `res-${i}`,
        name: `🌱 Semantic/colors/${name.replace(/-/g, '/')}`,
        type: 'color',
        value: 'rgb(10, 20, 30)',
        valuesByMode: { light: 'rgb(10, 20, 30)', dark: 'rgb(200, 210, 220)' },
      })),
      ...nonReservedColors.map((name, i) => ({
        id: `nonres-${i}`,
        name: `🌱 Semantic/colors/${name.replace(/-/g, '/')}`,
        type: 'color',
        value: 'rgb(40, 50, 60)',
      })),
      ...radiusScale.map((step, i) => ({
        id: `rad-${i}`,
        name: `🌱 Semantic/radius/rounded-${step}`,
        type: 'float',
        value: `${(i + 1) * 2}px`,
      })),
      { id: 'rad-none', name: '🌱 Semantic/radius/rounded-none', type: 'float', value: '0' },
      { id: 'rad-full', name: '🌱 Semantic/radius/rounded-full', type: 'float', value: '9999px' },
    ];

    const resolved = resolveTokens(tokens);
    const themeCSS = generateThemeCSS(tokens);
    const tokensCSS = generateTokensCSS(tokens);
    const tokensTS = generateTokensTS(tokens);
    const utilities = extractTailwindUtilityClasses(tokens);

    for (const name of reservedColors) {
      assert.ok(themeCSS.includes(`--color-kd-${name}:`), `expected --color-kd-${name} in theme.css`);
      assert.ok(!themeCSS.includes(`--color-${name}:`), `unexpected unprefixed --color-${name} in theme.css`);
      assert.ok(tokensCSS.includes(`--color-kd-${name}: rgb(10, 20, 30);`), `expected light --color-kd-${name} in tokens.css`);
      assert.ok(tokensCSS.includes(`--color-kd-${name}: rgb(200, 210, 220);`), `expected dark --color-kd-${name} in tokens.css`);
      assert.ok(tokensTS.includes(`"color-kd-${name}":`), `expected color-kd-${name} in tokens.ts`);
      assert.ok(utilities.includes(`text-kd-${name}`), `expected text-kd-${name} utility`);
      assert.ok(!utilities.includes(`text-${name}`), `unexpected unprefixed text-${name} utility`);
    }

    for (const name of nonReservedColors) {
      assert.ok(themeCSS.includes(`--color-${name}:`), `expected non-reserved --color-${name} unchanged`);
      assert.ok(!themeCSS.includes(`--color-kd-${name}:`), `non-reserved --color-${name} must not get kd- prefix`);
    }

    for (const step of radiusScale) {
      assert.ok(themeCSS.includes(`--radius-kd-${step}:`), `expected --radius-kd-${step} in theme.css`);
      assert.ok(!themeCSS.includes(`--radius-${step}:`), `unexpected unprefixed --radius-${step} in theme.css`);
      assert.ok(tokensCSS.includes(`--radius-kd-${step}:`), `expected --radius-kd-${step} in tokens.css`);
      assert.ok(tokensTS.includes(`"radius-kd-${step}":`), `expected radius-kd-${step} in tokens.ts`);
      assert.ok(utilities.includes(`rounded-kd-${step}`), `expected rounded-kd-${step} utility`);
      assert.ok(!utilities.includes(`rounded-${step}`), `unexpected unprefixed rounded-${step} utility`);
    }

    assert.ok(!themeCSS.includes('--radius-none') && !themeCSS.includes('--radius-kd-none'));
    assert.ok(!themeCSS.includes('--radius-full') && !themeCSS.includes('--radius-kd-full'));
    assert.ok(!tokensCSS.includes('--radius-none') && !tokensCSS.includes('--radius-full'));
    assert.ok(!tokensTS.includes('radius-none') && !tokensTS.includes('radius-full'));
    assert.ok(!utilities.includes('rounded-none') && !utilities.includes('rounded-full'));
    assert.ok(!resolved.some((t) => /rounded-(none|full)$/.test(t.name)), 'resolveTokens omits rounded-none and rounded-full');
  });

  it('collision test: concatenating representative shadcn theme block with library/tokens/dist/theme.css + tokens.css in both orders has zero overlapping CSS custom properties', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const { fileURLToPath } = await import('node:url');
    const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

    const kdThemeCSS = fs.readFileSync(path.join(rootDir, 'library/tokens/dist/theme.css'), 'utf8');
    const kdTokensCSS = fs.readFileSync(path.join(rootDir, 'library/tokens/dist/tokens.css'), 'utf8');
    const kdCombined = `${kdThemeCSS}\n${kdTokensCSS}`;

    const shadcnThemeBlock = `
@theme inline {
  --radius-xs: calc(var(--radius) - 6px);
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
  --radius-2xl: calc(var(--radius) + 8px);
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);
  --color-sidebar: var(--sidebar);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-ring: var(--sidebar-ring);
}
:root {
  --radius: 0.625rem;
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.145 0 0);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.145 0 0);
  --primary: oklch(0.205 0 0);
  --primary-foreground: oklch(0.985 0 0);
  --secondary: oklch(0.97 0 0);
  --secondary-foreground: oklch(0.205 0 0);
  --muted: oklch(0.97 0 0);
  --muted-foreground: oklch(0.556 0 0);
  --accent: oklch(0.97 0 0);
  --accent-foreground: oklch(0.205 0 0);
  --destructive: oklch(0.577 0.245 27.325);
  --destructive-foreground: oklch(0.985 0 0);
  --border: oklch(0.922 0 0);
  --input: oklch(0.922 0 0);
  --ring: oklch(0.708 0 0);
  --chart-1: oklch(0.646 0.222 41.116);
  --chart-2: oklch(0.6 0.118 184.704);
  --chart-3: oklch(0.398 0.07 227.392);
  --chart-4: oklch(0.828 0.189 84.429);
  --chart-5: oklch(0.769 0.188 70.08);
  --sidebar: oklch(0.985 0 0);
  --sidebar-foreground: oklch(0.145 0 0);
  --sidebar-primary: oklch(0.205 0 0);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent: oklch(0.97 0 0);
  --sidebar-accent-foreground: oklch(0.205 0 0);
  --sidebar-border: oklch(0.922 0 0);
  --sidebar-ring: oklch(0.708 0 0);
}
.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  --primary: oklch(0.922 0 0);
  --primary-foreground: oklch(0.205 0 0);
  --secondary: oklch(0.269 0 0);
  --secondary-foreground: oklch(0.985 0 0);
  --destructive: oklch(0.704 0.191 22.216);
  --destructive-foreground: oklch(0.985 0 0);
}
`;

    const extractDefinedVars = (css) =>
      new Set([...css.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)].map((m) => m[1]));

    const findDuplicateDefinitionsAcrossBlocks = (blockA, blockB) => {
      const varsA = extractDefinedVars(blockA);
      const varsB = extractDefinedVars(blockB);
      return [...varsA].filter((v) => varsB.has(v)).sort();
    };

    // Concatenate in both orders (shadcn -> kd and kd -> shadcn) and assert the overlap set is empty
    const order1 = `${shadcnThemeBlock}\n${kdCombined}`;
    const order2 = `${kdCombined}\n${shadcnThemeBlock}`;
    assert.ok(order1.length > 0 && order2.length > 0);
    assert.deepEqual(findDuplicateDefinitionsAcrossBlocks(shadcnThemeBlock, kdCombined), []);
    assert.deepEqual(findDuplicateDefinitionsAcrossBlocks(kdCombined, shadcnThemeBlock), []);
  });

  it('source scan test: no .lite.tsx, Tier 1 core-*.ts helper, or knowledge.json rule uses unprefixed rounded-(xs|sm|md|lg|xl|2xl) or reserved colour utility', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const { fileURLToPath } = await import('node:url');
    const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

    const unprefixedRadiusRe = /(?<![-a-z0-9])rounded-(?:(?:[tblr]|tl|tr|bl|br)-)?(?:xs|sm|md|lg|xl|2xl)(?![-a-z0-9])/;
    const unprefixedColorRe =
      /(?<![-a-z0-9])(?:bg|text|border|ring|fill|stroke|outline)-(?:background|foreground|card|card-foreground|popover|popover-foreground|primary|primary-foreground|secondary|secondary-foreground|muted|muted-foreground|accent|accent-foreground|destructive|destructive-foreground|border|input|ring|chart-[1-5]|sidebar|sidebar-foreground|sidebar-primary|sidebar-primary-foreground|sidebar-accent|sidebar-accent-foreground|sidebar-border|sidebar-ring)(?![-a-z0-9])/;

    const filesToScan = [];
    for (const relDir of ['src/components', 'src/examples', 'packages/mitosis-compiler/src']) {
      const absDir = path.join(rootDir, relDir);
      for (const entry of fs.readdirSync(absDir)) {
        if (entry.endsWith('.lite.tsx') || /^core-.*\.ts$/.test(entry)) {
          filesToScan.push(path.join(relDir, entry));
        }
      }
    }
    filesToScan.push('src/knowledge.json');

    const offenders = [];
    for (const relPath of filesToScan) {
      const content = fs.readFileSync(path.join(rootDir, relPath), 'utf8');
      const radMatch = content.match(unprefixedRadiusRe);
      if (radMatch) offenders.push(`${relPath}: ${radMatch[0]}`);
      const colMatch = content.match(unprefixedColorRe);
      if (colMatch) offenders.push(`${relPath}: ${colMatch[0]}`);
    }

    assert.deepEqual(offenders, []);
  });
});
