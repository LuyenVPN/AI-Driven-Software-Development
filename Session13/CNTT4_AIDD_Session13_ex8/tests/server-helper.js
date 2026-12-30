import {spawn} from 'node:child_process';
import {mkdtempSync, rmSync} from 'node:fs';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

const getFreePort = () =>
  new Promise((resolve) => {
    const probe = createServer();
    probe.listen(0, '127.0.0.1', () => {
      const {port} = probe.address();
      probe.close(() => resolve(port));
    });
  });

// Starts the real server with a throwaway database, so server/data.db is never touched.
export async function startServer() {
  const tempDir = mkdtempSync(join(tmpdir(), 'booking-app-test-'));
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, ['server/index.js'], {
    cwd: projectRoot,
    env: {...process.env, PORT: String(port), DB_PATH: join(tempDir, 'test.db')},
    stdio: 'ignore',
  });

  const api = async (path, options = {}) => {
    const response = await fetch(`${baseUrl}${path}`, {headers: {'content-type': 'application/json'}, ...options});
    return {status: response.status, body: await response.json()};
  };

  const deadline = Date.now() + 5000;
  while (Date.now() < deadline) {
    try {
      await api('/api/health');
      break;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  }

  const stop = async () => {
    if (child.exitCode === null) {
      await new Promise((resolve) => {
        child.once('exit', resolve);
        child.kill();
      });
    }
    rmSync(tempDir, {recursive: true, force: true});
  };

  return {api, stop};
}
