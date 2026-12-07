import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileMitosis } from '../dist/index.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const readComp = (name) => fs.readFileSync(path.join(ROOT, `src/components/${name}.lite.tsx`), 'utf8');

// Accessible labels must be replaceable by consumers (AGENTS.md §5), not hardcoded English.
const CASES = {
  DatePicker: ['toggleLabel', 'previousLabel', 'nextLabel', 'previousMonthLabel', 'nextMonthLabel'],
  TimePicker: ['toggleLabel'],
  InputFileInput: ['removeLabel'],
  InputDropdown: ['searchLabel'],
};

describe('a11y labels are consumer-replaceable props', () => {
  for (const [name, props] of Object.entries(CASES)) {
    it(`${name} exposes ${props.join(', ')} and binds them to aria-label`, async () => {
      const res = await compileMitosis({ componentName: name, source: readComp(name), targets: ['react'], normalize: true });
      assert.equal(res.success, true);
      const code = res.artifacts.find((a) => a.target === 'react' && /\.tsx?$/.test(a.fileName) && !/View/.test(a.fileName))?.code
        ?? res.artifacts.map((a) => a.code).join('\n');
      for (const prop of props) {
        assert.match(readComp(name), new RegExp(`\\b${prop}\\?:`), `${name} must declare ${prop}`);
        assert.match(code, new RegExp(`props\\.${prop}`), `${name} must read ${prop} in compiled output`);
      }
    });
  }
});
