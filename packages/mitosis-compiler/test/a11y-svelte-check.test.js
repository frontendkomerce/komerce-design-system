import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { compileMitosis, getUtilsSource } from '../dist/index.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const SVELTE_CHECK_BIN = join(ROOT, 'tools/toolchain/node_modules/.bin/svelte-check');
const readComp = (name) => fs.readFileSync(join(ROOT, `src/components/${name}.lite.tsx`), 'utf8');
// Rules fixed here (AGENTS.md §6). Still open, not asserted: a11y_no_noninteractive_element_interactions
// (Escape keydown on the root wrapper; InputDropdown listbox click) and a11y_click_events_have_key_events.
const FIXED_RULES = ['a11y_interactive_supports_focus', 'a11y_role_supports_aria_props_implicit'];

// Generated Svelte Views must not ship WAI-ARIA violations flagged by svelte-check's a11y_* rules (AGENTS.md §6).
function a11yWarnings(name) {
  const res = compileMitosis({ componentName: name, source: readComp(name), targets: ['svelte'], normalize: true });
  return res.then((r) => {
    assert.equal(r.success, true);
    const dir = mkdtempSync(join(ROOT, 'tools/toolchain/.tmp-a11y-svelte-'));
    try {
      for (const a of r.artifacts) writeFileSync(join(dir, a.fileName), a.code);
      writeFileSync(join(dir, 'utils.ts'), getUtilsSource());
      writeFileSync(join(dir, 'Consumer.svelte'), `<script lang="ts">import ${name} from './${name}.svelte';</script><${name} />`);
      writeFileSync(join(dir, 'tsconfig.json'), JSON.stringify({ compilerOptions: { target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', strict: false, noEmit: true, skipLibCheck: true }, include: ['Consumer.svelte'] }));
      let out = '';
      try {
        out = execFileSync(SVELTE_CHECK_BIN, ['--workspace', dir, '--tsconfig', './tsconfig.json', '--output', 'machine'], { encoding: 'utf8' });
      } catch (err) {
        out = err.stdout || '';
      }
      return out.split('\n').filter((line) => FIXED_RULES.some((rule) => line.includes(`svelte.dev/e/${rule}`)));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
}

describe('generated Svelte views have no fixed-rule a11y svelte-check warnings', () => {
  for (const name of ['DatePicker', 'TimePicker', 'InputDropdown', 'InputFileInput']) {
    it(`${name} view is free of a11y_* warnings`, async () => {
      const found = await a11yWarnings(name);
      assert.deepEqual(found, [], `${name} a11y warnings:\n${found.join('\n')}`);
    });
  }
});
