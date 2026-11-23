import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileMitosis, wrapVue2AriaBindings, ariaState } from '../dist/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

describe('Vue 2 ARIA states', () => {
  it('ariaState keeps false as "false" and omits null/undefined', () => {
    assert.equal(ariaState(false), 'false');
    assert.equal(ariaState(true), true);
    assert.equal(ariaState(undefined), undefined);
    assert.equal(ariaState('page'), 'page');
  });


  it('wraps every :aria-* binding, imports the helper and exposes it in data()', () => {
    const sfc = '<template>\n  <div :aria-expanded="isOpen" :aria-label="label" aria-hidden="true"></div>\n</template>\n\n<script lang="ts">\nimport { cn } from "./utils";\nexport default {\n  data() {\n    return { cn };\n  },\n};\n</script>\n';
    const out = wrapVue2AriaBindings(sfc);
    assert.match(out, /:aria-expanded="ariaState\(isOpen\)"/);
    assert.match(out, /:aria-label="ariaState\(label\)"/);
    assert.match(out, / aria-hidden="true"/);
    assert.match(out, /return \{ ariaState, cn \}/);
    assert.match(out, /ariaState/);
    const noData = wrapVue2AriaBindings(sfc.replace('  data() {\n    return { cn };\n  },\n', ''));
    assert.match(noData, /export default \{\n  data\(\) \{\n    return \{ ariaState \};/);
    assert.equal(wrapVue2AriaBindings('<template><div></div></template>'), '<template><div></div></template>');
  });

  it('compiled Vue 2 InputDropdown routes aria-expanded through ariaState', async () => {
    const source = readFileSync(resolve(__dirname, '../../../src/components/InputDropdown.lite.tsx'), 'utf8');
    const res = await compileMitosis({ componentName: 'InputDropdown', source, targets: ['vue2'], checks: { lint: false, types: false, targets: false } });
    const view = res.artifacts.find((a) => a.target === 'vue2' && /View\.vue$/.test(a.fileName)) || res.artifacts.find((a) => a.target === 'vue2');
    assert.match(view.code, /:aria-expanded="ariaState\(/);
    assert.doesNotMatch(view.code, /:aria-expanded="(?!ariaState\()/);
    assert.match(view.code, /return \{[^}]*\bariaState\b/);
  });
});
