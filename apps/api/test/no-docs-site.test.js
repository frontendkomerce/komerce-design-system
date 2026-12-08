import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { createLocalEnvironment } from '../dist/local-runner.js';

async function waitTerminal(svc, jobId, attemptsLeft = 200) {
  const job = await svc.getJob(jobId);
  if (['succeeded', 'partially_succeeded', 'failed'].includes(job.status)) return job;
  if (attemptsLeft === 0) throw new Error('job never reached a terminal state');
  await new Promise((r) => setTimeout(r, 20));
  return waitTerminal(svc, jobId, attemptsLeft - 1);
}

describe('local sync writes no docs site (@km-design-system/api)', () => {
  it('a default `komerce sync` leaves apps/docs alone and emits no docs artifacts', async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'supernova-no-docs-'));
    fs.writeFileSync(path.join(root, 'pnpm-workspace.yaml'), 'packages: []\n');
    const prevMock = process.env.KOMERCE_DEV_MOCK_LLM;
    process.env.KOMERCE_DEV_MOCK_LLM = 'true';
    try {
      const { svc } = createLocalEnvironment(root);
      const jobId = await svc.submitExtraction({
        document: {
          name: 'NoDocsDS',
          tokens: [{ name: 'Primary', type: 'color', value: '#2563eb' }],
          components: [{ id: '1', name: 'Button' }],
        },
        publishers: ['local'],
      });
      const job = await waitTerminal(svc, jobId);
      assert.notEqual(job.status, 'failed', JSON.stringify(job.error));
      assert.deepEqual(job.artifacts.filter((a) => a.target === 'docs').map((a) => a.fileName), []);
      assert.equal(fs.existsSync(path.join(root, 'apps', 'docs')), false, 'apps/docs must not be created');
    } finally {
      if (prevMock === undefined) delete process.env.KOMERCE_DEV_MOCK_LLM;
      else process.env.KOMERCE_DEV_MOCK_LLM = prevMock;
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});
