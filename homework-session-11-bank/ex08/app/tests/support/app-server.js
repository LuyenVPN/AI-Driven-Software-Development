// Mở một máy chủ riêng cho test, dùng cơ sở dữ liệu tạm. Không đụng server/data.db.
import {spawn} from 'node:child_process';
import {mkdtempSync, rmSync} from 'node:fs';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const projectRoot = fileURLToPath(new URL('../..', import.meta.url));

const getFreePort = () => new Promise((resolve, reject) => {
  const probe = createServer();
  probe.on('error', reject);
  probe.listen(0, '127.0.0.1', () => {
    const {port} = probe.address();
    probe.close(() => resolve(port));
  });
});

export async function startTestServer(extraEnv = {}) {
  const tempDir = mkdtempSync(join(tmpdir(), 'booking-test-'));
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, ['server/index.js'], {
    cwd: projectRoot,
    env: {...process.env, PORT: String(port), DB_PATH: join(tempDir, 'test.db'), ...extraEnv},
    stdio: 'ignore',
  });

  const deadline = Date.now() + 10000;
  while (true) {
    try {
      if ((await fetch(`${baseUrl}/api/health`)).ok) break;
    } catch {
      // máy chủ chưa sẵn sàng
    }
    if (Date.now() > deadline) throw new Error('Máy chủ test không khởi động được');
    await new Promise((resolve) => setTimeout(resolve, 50));
  }

  const api = async (path, method = 'GET', payload) => {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {'content-type': 'application/json'},
      body: payload ? JSON.stringify(payload) : undefined,
    });
    return {status: response.status, body: await response.json()};
  };

  const book = (overrides = {}) => api('/api/bookings', 'POST', {
    roomId: 1, owner: 'Nam', title: 'Họp thử', date: '2099-03-02', startTime: '09:00', endTime: '10:00', ...overrides,
  });

  const listBookings = async () => (await api('/api/bookings')).body;

  const stop = async () => {
    if (child.exitCode === null) {
      await new Promise((resolve) => {
        child.once('exit', resolve);
        child.kill();
      });
    }
    rmSync(tempDir, {recursive: true, force: true});
  };

  return {api, book, listBookings, stop};
}
