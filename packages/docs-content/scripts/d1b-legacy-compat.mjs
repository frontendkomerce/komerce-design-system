import fs from 'node:fs';
import path from 'node:path';

/**
 * TEMPORARY D1b layout emitter (`dist/<slug>.json` flat block array) kept ONLY so the unmigrated
 * D1b probe apps (`apps/docs-vue2` and `apps/docs-angular` on `feat/docs-content-e2e`) continue
 * to compile before `feat/docs-vue2-angular` is merged. Delete this file at branch integration.
 */
export function emitTemporaryD1bLegacyBlockArray(distDir, slug, blocks) {
  fs.writeFileSync(path.join(distDir, `${slug}.json`), JSON.stringify(blocks, null, 2) + '\n', 'utf-8');
}
