import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileMitosis } from '../dist/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

describe('Table scroll container is keyboard focusable', () => {
  it('every target emits tabindex="0" on the scrolling root (axe scrollable-region-focusable)', async () => {
    const source = readFileSync(resolve(__dirname, '../../../src/components/Table.lite.tsx'), 'utf8');
    const res = await compileMitosis({ componentName: 'Table', source, targets: ['vue2', 'vue3', 'react', 'svelte', 'angular'], checks: { lint: false, types: false, targets: false } });
    assert.equal(res.success, true, JSON.stringify(res.errors));
    for (const artifact of res.artifacts) {
      assert.match(artifact.code, /(?:attr\.)?tabindex\]?(?:="0"|:\s*0|=\{0\})/i,`${artifact.target} ${artifact.fileName} has no tabindex 0`);
    }
  });
});
