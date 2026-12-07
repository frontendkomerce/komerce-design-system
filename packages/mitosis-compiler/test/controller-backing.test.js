import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as headless from '../dist/utils-headless.js';
import { controllerSpecName } from '../dist/controller-spec.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const COMPONENTS_DIR = resolve(__dirname, '../../../src/components');

// A component is controller-backed only when its source imports bindControllerProps (AGENTS §4).
// A spec without that import is never wired, so its uncontrolled mode silently does nothing.
describe('every component with a controller spec is controller-backed', () => {
  const specs = Object.entries(headless).filter(
    ([name, value]) => name.endsWith('Controller') && value && typeof value === 'object' && Array.isArray(value.keys)
  );

  it('finds controller specs to check', () => {
    assert.ok(specs.length > 10, `expected many controller specs, got ${specs.length}`);
  });

  for (const [specName] of specs) {
    const componentName = specName.charAt(0).toUpperCase() + specName.slice(1, -'Controller'.length);
    const file = join(COMPONENTS_DIR, `${componentName}.lite.tsx`);
    if (!existsSync(file)) continue;
    it(`${componentName} imports bindControllerProps for ${specName}`, () => {
      assert.equal(controllerSpecName(componentName), specName);
      assert.match(readFileSync(file, 'utf8'), /import\s*\{[^}]*\bbindControllerProps\b[^}]*\}\s*from\s*'\.\/utils'/);
    });
  }
});
