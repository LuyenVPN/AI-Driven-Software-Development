import {spawn} from 'node:child_process';
import {mkdtempSync, rmSync} from 'node:fs';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const serverFile = fileURLToPath(new URL('../server.js', import.meta.url));

function findFreePort() {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once('error', reject);
    probe.listen(0, () => {
      const {port} = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

export function createTempDir(t) {
  const dir = mkdtempSync(join(tmpdir(), 'laundry-shop-'));
  t.after(() => rmSync(dir, {recursive: true, force: true, maxRetries: 5}));
  return dir;
}

// Starts the real server on a free port. Never touches the shop's own shop.db.
export async function startServer(dbPath) {
  const port = await findFreePort();
  const child = spawn(process.execPath, [serverFile], {
    env: {...process.env, PORT: String(port), DB_PATH: dbPath},
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let errors = '';
  child.stderr.on('data', (chunk) => (errors += chunk));
  await new Promise((resolve, reject) => {
    child.stdout.once('data', resolve);
    child.once('exit', () => reject(new Error('Server stopped early: ' + errors)));
  });

  async function request(path, payload) {
    const options = payload === undefined ? {} : {method: 'POST', body: JSON.stringify(payload)};
    const res = await fetch('http://localhost:' + port + path, options);
    return {status: res.status, data: await res.json()};
  }
  function stop() {
    return new Promise((resolve) => {
      if (child.exitCode !== null) return resolve();
      child.once('exit', resolve);
      child.kill();
    });
  }
  return {request, stop};
}

export const newOrder = (fields) => ({customer: 'Khách thử', phone: '0901234567', service: 'wash', weight: 1, ...fields});
