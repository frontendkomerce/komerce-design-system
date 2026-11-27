import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const AUDIT_SCRIPT = resolve(__dirname, 'a11y-audit.mjs');
const DIST_INDEX = resolve(__dirname, '../.vitepress/dist/index.html');

const FAKE_CHROME_SOURCE = `#!/usr/bin/env node
import http from 'node:http';
import crypto from 'node:crypto';

const mode = process.env.FAKE_CHROME_MODE || 'hang-evaluate';

const server = http.createServer((req, res) => {
  if (req.url?.startsWith('/json/new')) {
    if (mode === 'hang-navigation') return; // never responds to navigation target creation
    const port = server.address().port;
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({
      id: 'tab-1',
      webSocketDebuggerUrl: \`ws://127.0.0.1:\${port}/devtools/page/tab-1\`,
    }));
    return;
  }
  if (req.url?.startsWith('/json/close')) {
    res.writeHead(200, { 'content-type': 'text/plain' });
    res.end('Target is closing');
    return;
  }
  res.writeHead(404).end();
});

server.on('upgrade', (req, socket) => {
  const key = req.headers['sec-websocket-key'];
  const accept = crypto
    .createHash('sha1')
    .update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11')
    .digest('base64');
  socket.write(
    'HTTP/1.1 101 Switching Protocols\\r\\n' +
    'Upgrade: websocket\\r\\n' +
    'Connection: Upgrade\\r\\n' +
    \`Sec-WebSocket-Accept: \${accept}\\r\\n\\r\\n\`
  );
  let buf = Buffer.alloc(0);
  socket.on('data', (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length >= 2) {
      const second = buf[1];
      const masked = (second & 0x80) !== 0;
      let len = second & 0x7f;
      let offset = 2;
      if (len === 126) {
        if (buf.length < 4) return;
        len = buf.readUInt16BE(2);
        offset = 4;
      } else if (len === 127) {
        if (buf.length < 10) return;
        len = Number(buf.readBigUInt64BE(2));
        offset = 10;
      }
      const maskOffset = offset;
      if (masked) offset += 4;
      if (buf.length < offset + len) return;
      const payload = Buffer.alloc(len);
      for (let i = 0; i < len; i++) {
        payload[i] = masked ? buf[offset + i] ^ buf[maskOffset + (i & 3)] : buf[offset + i];
      }
      buf = buf.subarray(offset + len);
      let msg;
      try {
        msg = JSON.parse(payload.toString('utf8'));
      } catch {
        continue;
      }
      if (msg.id === 1 && mode === 'hang-evaluate') {
        const body = Buffer.from(
          JSON.stringify({ id: 1, result: { result: { type: 'object', value: ['React'] } } })
        );
        const header = Buffer.from([0x81, body.length]);
        socket.write(Buffer.concat([header, body]));
      }
      // For msg.id >= 2 (evaluating React tab), intentionally never reply to simulate a hung Runtime.evaluate.
    }
  });
});

server.listen(0, '127.0.0.1', () => {
  const { port } = server.address();
  process.stderr.write(\`DevTools listening on ws://127.0.0.1:\${port}/devtools/browser/fake\\n\`);
});
`;

function runAuditWithFakeChrome({
  mode,
  startupTimeoutMs = 20000,
  navTimeoutMs = 20000,
  evalTimeoutMs = 20000,
  settleMs = 50,
  processDeadlineMs = 6000,
}) {
  const tmp = mkdtempSync(join(tmpdir(), 'kd-audit-test-'));
  const fakeChrome = join(tmp, 'fake-chrome.mjs');
  writeFileSync(fakeChrome, FAKE_CHROME_SOURCE, 'utf8');
  chmodSync(fakeChrome, 0o755);

  let createdDistStub = false;
  if (!existsSync(DIST_INDEX)) {
    mkdirSync(dirname(DIST_INDEX), { recursive: true });
    writeFileSync(DIST_INDEX, '<!doctype html><html><body>stub</body></html>', 'utf8');
    createdDistStub = true;
  }

  return new Promise((res, rej) => {
    const child = spawn(
      process.execPath,
      [AUDIT_SCRIPT, '--components', 'Button', '--enforce'],
      {
        env: {
          ...process.env,
          CHROME_BIN: fakeChrome,
          FAKE_CHROME_MODE: mode,
          KD_CDP_STARTUP_TIMEOUT_MS: String(startupTimeoutMs),
          KD_CDP_NAV_TIMEOUT_MS: String(navTimeoutMs),
          KD_CDP_EVAL_TIMEOUT_MS: String(evalTimeoutMs),
          KD_AUDIT_SETTLE_MS: String(settleMs),
          KD_AUDIT_REPORT: join(tmp, 'a11y.json'),
        },
        stdio: ['ignore', 'pipe', 'pipe'],
      }
    );
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => { stderr += d; });

    let cleaned = false;
    let timedOut = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      if (createdDistStub) rmSync(DIST_INDEX, { force: true });
      rmSync(tmp, { recursive: true, force: true });
    };

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, processDeadlineMs);

    child.on('exit', (code) => {
      clearTimeout(timer);
      cleanup();
      if (timedOut) {
        rej(new Error(`a11y-audit.mjs hung beyond ${processDeadlineMs}ms (${mode})`));
        return;
      }
      res({ code, output: `${stdout}\n${stderr}` });
    });
  });
}

describe('a11y-audit CDP per-call timeout (R14)', () => {
  it('fails fast naming the component and target when Runtime.evaluate never resolves', async () => {
    const { code, output } = await runAuditWithFakeChrome({
      mode: 'hang-evaluate',
      evalTimeoutMs: 300,
    });
    assert.equal(code, 1, `expected exit code 1 when evaluate times out, got ${code} (${output})`);
    assert.match(output, /Button/, 'error must name the component (Button)');
    assert.match(output, /React/, 'error must name the target framework (React)');
    assert.match(output, /timed out|timeout/i, 'error must report a timeout');
  });

  it('fails fast naming the component when tab navigation never resolves', async () => {
    const { code, output } = await runAuditWithFakeChrome({
      mode: 'hang-navigation',
      navTimeoutMs: 300,
    });
    assert.equal(code, 1, `expected exit code 1 when navigation times out, got ${code} (${output})`);
    assert.match(output, /Button/, 'error must name the component (Button)');
    assert.match(output, /timed out|timeout/i, 'error must report a timeout');
  });
});
