import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileMitosis } from '../dist/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

async function compileVue2(componentName) {
  const source = readFileSync(resolve(__dirname, '../../../src/components', `${componentName}.lite.tsx`), 'utf8');
  const res = await compileMitosis({ componentName, source, targets: ['vue2'], checks: { lint: false, types: false, targets: false } });
  return res.artifacts.filter((a) => a.target === 'vue2');
}

describe('Vue 2 listener forwarding', () => {
  it('non-controller component forwards parent listeners to its root element', async () => {
    const [button] = await compileVue2('Button');
    assert.match(button.code, /<template>\s*<button v-on="\$listeners"/);
  });

  it('controller host View does not forward again (host already maps listeners to props)', async () => {
    const artifacts = await compileVue2('Dialog');
    const view = artifacts.find((a) => /View\.vue$/.test(a.fileName));
    assert.ok(view, 'DialogView.vue is emitted');
    assert.doesNotMatch(view.code, /v-on="\$listeners"/);
  });
});
