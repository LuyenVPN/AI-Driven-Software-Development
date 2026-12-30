import {after, before, describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync, rmSync} from 'node:fs';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const {port} = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

async function waitForHealth(baseUrl, timeoutMs = 5000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${baseUrl}/api/health`);
      if (res.ok) return;
    } catch {
      // Server not listening yet
    }
    await new Promise((r) => setTimeout(r, 50));
  }
  throw new Error(`Server did not become healthy within ${timeoutMs}ms`);
}

describe('Booking API', () => {
  let baseUrl;
  let serverProc;
  let tempDir;

  before(async () => {
    tempDir = mkdtempSync(join(tmpdir(), 'booking-app-test-'));
    const dbPath = join(tempDir, 'test.db');
    const port = await getFreePort();
    baseUrl = `http://127.0.0.1:${port}`;

    serverProc = spawn(process.execPath, ['server/index.js'], {
      cwd: projectRoot,
      env: {...process.env, PORT: String(port), DB_PATH: dbPath},
      stdio: 'ignore',
    });

    await waitForHealth(baseUrl);
  });

  after(async () => {
    if (serverProc && serverProc.exitCode === null) {
      await new Promise((resolve) => {
        serverProc.once('exit', resolve);
        serverProc.kill();
      });
    }
    if (tempDir) {
      rmSync(tempDir, {recursive: true, force: true});
    }
  });

  async function api(path, options = {}) {
    const res = await fetch(`${baseUrl}${path}`, {
      headers: {'content-type': 'application/json', ...options.headers},
      ...options,
    });
    const body = await res.json();
    return {status: res.status, body};
  }

  it('creates a single booking and reflects it in bookings and room availability', async () => {
    const createRes = await api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 1,
        owner: 'Nam',
        title: 'Họp kế hoạch Q1',
        date: '2030-12-20',
        startTime: '09:00',
        endTime: '10:30',
      }),
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.ok, true);

    const bookingsRes = await api('/api/bookings?owner=Nam');
    assert.equal(bookingsRes.status, 200);
    const created = bookingsRes.body.find(
      (b) => b.title === 'Họp kế hoạch Q1' && b.date === '2030-12-20',
    );
    assert.ok(created);
    assert.equal(created.roomId, 1);
    assert.equal(created.startTime, '09:00');
    assert.equal(created.endTime, '10:30');
    assert.equal(created.status, 'booked');

    const roomsRes = await api('/api/rooms?date=2030-12-20');
    assert.equal(roomsRes.status, 200);
    const room1 = roomsRes.body.find((r) => r.id === 1);
    assert.ok(room1);
    assert.deepEqual(room1.bookedSlots, [{startTime: '09:00', endTime: '10:30'}]);
  });

  it('rejects invalid booking payloads with 400', async () => {
    const invalidCases = [
      {roomId: 1, owner: 'Nam', title: '', date: '2030-12-21', startTime: '09:00', endTime: '10:00'},
      {roomId: 1, owner: 'Nam', title: 'Sai ngày', date: '21/12/2026', startTime: '09:00', endTime: '10:00'},
      {roomId: 1, owner: 'Nam', title: 'Giờ bằng nhau', date: '2030-12-21', startTime: '10:00', endTime: '10:00'},
      {roomId: 1, owner: 'Nam', title: 'Giờ ngược', date: '2030-12-21', startTime: '11:00', endTime: '10:00'},
    ];

    for (const payload of invalidCases) {
      const res = await api('/api/bookings', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      assert.equal(res.status, 400);
      assert.ok(res.body.error);
    }
  });

  it('rejects overlapping bookings in the same room but allows adjacent slots and other rooms', async () => {
    const first = await api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 2,
        owner: 'Nam',
        title: 'Review thiết kế',
        date: '2030-12-22',
        startTime: '09:00',
        endTime: '10:00',
      }),
    });
    assert.equal(first.status, 201);

    const overlap = await api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 2,
        owner: 'Hà',
        title: 'Họp trùng giờ',
        date: '2030-12-22',
        startTime: '09:30',
        endTime: '10:30',
      }),
    });
    assert.equal(overlap.status, 409);
    assert.equal(overlap.body.error, 'Phòng đã có người đặt trong giờ này');

    const adjacent = await api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 2,
        owner: 'Nam',
        title: 'Họp nối tiếp',
        date: '2030-12-22',
        startTime: '10:00',
        endTime: '11:00',
      }),
    });
    assert.equal(adjacent.status, 201);

    const otherRoom = await api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 3,
        owner: 'Nam',
        title: 'Phòng khác cùng giờ',
        date: '2030-12-22',
        startTime: '09:00',
        endTime: '10:00',
      }),
    });
    assert.equal(otherRoom.status, 201);
  });

  it('handles weekly recurring bookings, validation, and partial conflicts', async () => {
    const badWeeks = await api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 1,
        owner: 'Nam',
        title: 'Lặp sai số tuần',
        date: '2031-01-05',
        startTime: '09:00',
        endTime: '10:00',
        repeatWeekly: true,
        weeks: 1,
      }),
    });
    assert.equal(badWeeks.status, 400);

    // Block the second week (2027-01-12)
    const blocker = await api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 1,
        owner: 'Hà',
        title: 'Lịch chặn tuần 2',
        date: '2031-01-12',
        startTime: '09:00',
        endTime: '10:00',
      }),
    });
    assert.equal(blocker.status, 201);

    // Without skipConflicts -> 409 partialConflict, no bookings created
    const partial = await api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 1,
        owner: 'Nam',
        title: 'Standup tuần',
        date: '2031-01-05',
        startTime: '09:00',
        endTime: '10:00',
        repeatWeekly: true,
        weeks: 3,
      }),
    });
    assert.equal(partial.status, 409);
    assert.equal(partial.body.partialConflict, true);
    assert.deepEqual(partial.body.conflictDates, ['2031-01-12']);
    assert.deepEqual(partial.body.availableDates, ['2031-01-05', '2031-01-19']);

    // With skipConflicts -> 201 for available dates only
    const skipped = await api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 1,
        owner: 'Nam',
        title: 'Standup tuần',
        date: '2031-01-05',
        startTime: '09:00',
        endTime: '10:00',
        repeatWeekly: true,
        weeks: 3,
        skipConflicts: true,
      }),
    });
    assert.equal(skipped.status, 201);
    assert.equal(skipped.body.createdCount, 2);
    assert.ok(skipped.body.seriesId);
    assert.deepEqual(skipped.body.dates, ['2031-01-05', '2031-01-19']);
  });

  it('cancels a booking by status and frees the slot for re-booking', async () => {
    const createRes = await api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 3,
        owner: 'Nam',
        title: 'Lịch sẽ hủy',
        date: '2030-12-28',
        startTime: '14:00',
        endTime: '15:00',
      }),
    });
    assert.equal(createRes.status, 201);

    const listBefore = await api('/api/bookings?owner=Nam');
    const target = listBefore.body.find(
      (b) => b.title === 'Lịch sẽ hủy' && b.date === '2030-12-28',
    );
    assert.ok(target);

    const cancelRes = await api(`/api/bookings/${target.id}/cancel`, {
      method: 'PATCH',
      body: JSON.stringify({scope: 'single'}),
    });
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.status, 'cancelled');
    assert.deepEqual(cancelRes.body.cancelledIds, [target.id]);

    // Record still exists with status = 'cancelled'
    const listAfter = await api('/api/bookings?owner=Nam');
    const cancelledRecord = listAfter.body.find((b) => b.id === target.id);
    assert.ok(cancelledRecord);
    assert.equal(cancelledRecord.status, 'cancelled');

    // Slot is now free to book again
    const rebookRes = await api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 3,
        owner: 'Nam',
        title: 'Đặt lại sau khi hủy',
        date: '2030-12-28',
        startTime: '14:00',
        endTime: '15:00',
      }),
    });
    assert.equal(rebookRes.status, 201);
  });

  it('cancels following occurrences in a weekly series', async () => {
    const seriesRes = await api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 2,
        owner: 'Nam',
        title: 'Đồng bộ sản phẩm',
        date: '2031-02-01',
        startTime: '15:00',
        endTime: '16:00',
        repeatWeekly: true,
        weeks: 3,
      }),
    });
    assert.equal(seriesRes.status, 201);
    assert.equal(seriesRes.body.createdCount, 3);

    const bookings = (await api('/api/bookings?owner=Nam')).body.filter(
      (b) => b.seriesId === seriesRes.body.seriesId,
    );
    assert.equal(bookings.length, 3);

    // Cancel from the 2nd occurrence onward
    const second = bookings.find((b) => b.date === '2031-02-08');
    const cancelFollowing = await api(`/api/bookings/${second.id}/cancel`, {
      method: 'PATCH',
      body: JSON.stringify({scope: 'following'}),
    });
    assert.equal(cancelFollowing.status, 200);
    assert.equal(cancelFollowing.body.cancelledIds.length, 2);

    const updated = (await api('/api/bookings?owner=Nam')).body.filter(
      (b) => b.seriesId === seriesRes.body.seriesId,
    );
    const statusByDate = Object.fromEntries(updated.map((b) => [b.date, b.status]));
    assert.deepEqual(statusByDate, {
      '2031-02-01': 'booked',
      '2031-02-08': 'cancelled',
      '2031-02-15': 'cancelled',
    });
  });

  it('returns 404 when cancelling a non-existent booking', async () => {
    const res = await api('/api/bookings/999999/cancel', {
      method: 'PATCH',
      body: JSON.stringify({scope: 'single'}),
    });
    assert.equal(res.status, 404);
  });

  function localIsoDate(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  it('(1) allows cancelling a booking that starts in the future', async () => {
    const futureDate = localIsoDate(5);
    const createRes = await api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 1,
        owner: 'Nam',
        title: 'Lịch tương lai được hủy',
        date: futureDate,
        startTime: '10:00',
        endTime: '11:00',
      }),
    });
    assert.equal(createRes.status, 201);

    const created = (await api('/api/bookings?owner=Nam')).body.find(
      (b) => b.title === 'Lịch tương lai được hủy' && b.date === futureDate,
    );
    assert.ok(created);

    const cancelRes = await api(`/api/bookings/${created.id}/cancel`, {
      method: 'PATCH',
      body: JSON.stringify({scope: 'single'}),
    });
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.status, 'cancelled');
    assert.deepEqual(cancelRes.body.cancelledIds, [created.id]);

    const after = (await api('/api/bookings?owner=Nam')).body.find((b) => b.id === created.id);
    assert.equal(after.status, 'cancelled');
  });

  it('(2) rejects cancelling a booking that has already started or passed with 409 and Vietnamese message, keeping status booked', async () => {
    const pastDate = localIsoDate(-2);
    const todayDate = localIsoDate(0);

    const pastCreate = await api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 1,
        owner: 'Nam',
        title: 'Lịch đã qua',
        date: pastDate,
        startTime: '09:00',
        endTime: '10:00',
      }),
    });
    assert.equal(pastCreate.status, 201);

    const ongoingCreate = await api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 2,
        owner: 'Nam',
        title: 'Lịch đang diễn ra',
        date: todayDate,
        startTime: '00:00',
        endTime: '23:59',
      }),
    });
    assert.equal(ongoingCreate.status, 201);

    const bookings = (await api('/api/bookings?owner=Nam')).body;
    const pastBooking = bookings.find((b) => b.title === 'Lịch đã qua' && b.date === pastDate);
    const ongoingBooking = bookings.find((b) => b.title === 'Lịch đang diễn ra' && b.date === todayDate);
    assert.ok(pastBooking);
    assert.ok(ongoingBooking);

    for (const target of [pastBooking, ongoingBooking]) {
      const cancelRes = await api(`/api/bookings/${target.id}/cancel`, {
        method: 'PATCH',
        body: JSON.stringify({scope: 'single'}),
      });
      assert.equal(cancelRes.status, 409);
      assert.equal(typeof cancelRes.body.error, 'string');
      assert.match(
        cancelRes.body.error,
        /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i,
      );

      const after = (await api('/api/bookings?owner=Nam')).body.find((b) => b.id === target.id);
      assert.equal(after.status, 'booked');
    }
  });

  it('(3) cancelling following occurrences only cancels unstarted occurrences', async () => {
    const startDate = localIsoDate(-7);
    const seriesRes = await api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 3,
        owner: 'Nam',
        title: 'Chuỗi qua hiện tại tới tương lai',
        date: startDate,
        startTime: '00:00',
        endTime: '23:59',
        repeatWeekly: true,
        weeks: 3,
      }),
    });
    assert.equal(seriesRes.status, 201);
    assert.equal(seriesRes.body.createdCount, 3);

    const occurrences = (await api('/api/bookings?owner=Nam')).body.filter(
      (b) => b.seriesId === seriesRes.body.seriesId,
    );
    assert.equal(occurrences.length, 3);

    const [pastOcc, ongoingOcc, futureOcc] = occurrences;

    const cancelFollowing = await api(`/api/bookings/${pastOcc.id}/cancel`, {
      method: 'PATCH',
      body: JSON.stringify({scope: 'following'}),
    });
    assert.equal(cancelFollowing.status, 200);
    assert.deepEqual(cancelFollowing.body.cancelledIds, [futureOcc.id]);

    const updated = (await api('/api/bookings?owner=Nam')).body.filter(
      (b) => b.seriesId === seriesRes.body.seriesId,
    );
    const statusById = Object.fromEntries(updated.map((b) => [b.id, b.status]));
    assert.deepEqual(statusById, {
      [pastOcc.id]: 'booked',
      [ongoingOcc.id]: 'booked',
      [futureOcc.id]: 'cancelled',
    });
  });

  it('returns 404 when rescheduling a non-existent booking', async () => {
    const res = await api('/api/bookings/999999/reschedule', {
      method: 'PATCH',
      body: JSON.stringify({startTime: '10:00', endTime: '11:00'}),
    });
    assert.equal(res.status, 404);
    assert.ok(res.body.error);
  });

  it('rejects invalid time ranges when rescheduling with 400', async () => {
    const futureDate = localIsoDate(5);
    const createRes = await api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 1,
        owner: 'Nam',
        title: 'Lịch kiểm tra giờ đổi',
        date: futureDate,
        startTime: '09:00',
        endTime: '10:00',
      }),
    });
    assert.equal(createRes.status, 201);
    const created = (await api('/api/bookings?owner=Nam')).body.find(
      (b) => b.title === 'Lịch kiểm tra giờ đổi' && b.date === futureDate,
    );
    assert.ok(created);

    const invalidPayloads = [
      {endTime: '11:00'},
      {startTime: '10:00'},
      {startTime: '9:00', endTime: '10:00'},
      {startTime: '10:00', endTime: '10:00'},
      {startTime: '11:00', endTime: '10:00'},
    ];

    for (const payload of invalidPayloads) {
      const res = await api(`/api/bookings/${created.id}/reschedule`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      assert.equal(res.status, 400);
      assert.ok(res.body.error);
    }
  });

  it('rejects rescheduling a cancelled booking with 409 and keeps original times', async () => {
    const futureDate = localIsoDate(6);
    const createRes = await api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 1,
        owner: 'Nam',
        title: 'Lịch đã hủy không đổi giờ',
        date: futureDate,
        startTime: '13:00',
        endTime: '14:00',
      }),
    });
    assert.equal(createRes.status, 201);
    const created = (await api('/api/bookings?owner=Nam')).body.find(
      (b) => b.title === 'Lịch đã hủy không đổi giờ' && b.date === futureDate,
    );
    assert.ok(created);

    const cancelRes = await api(`/api/bookings/${created.id}/cancel`, {
      method: 'PATCH',
      body: JSON.stringify({scope: 'single'}),
    });
    assert.equal(cancelRes.status, 200);

    const rescheduleRes = await api(`/api/bookings/${created.id}/reschedule`, {
      method: 'PATCH',
      body: JSON.stringify({startTime: '15:00', endTime: '16:00'}),
    });
    assert.equal(rescheduleRes.status, 409);
    assert.ok(rescheduleRes.body.error);

    const after = (await api('/api/bookings?owner=Nam')).body.find((b) => b.id === created.id);
    assert.equal(after.startTime, '13:00');
    assert.equal(after.endTime, '14:00');
    assert.equal(after.status, 'cancelled');
  });

  it('rejects rescheduling a past or ongoing booking with 409 and keeps original times', async () => {
    const pastDate = localIsoDate(-1);
    const todayDate = localIsoDate(0);

    const pastCreate = await api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 1,
        owner: 'Nam',
        title: 'Lịch quá khứ không đổi giờ',
        date: pastDate,
        startTime: '10:00',
        endTime: '11:00',
      }),
    });
    assert.equal(pastCreate.status, 201);
    const ongoingCreate = await api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 1,
        owner: 'Nam',
        title: 'Lịch đang diễn ra không đổi giờ',
        date: todayDate,
        startTime: '00:00',
        endTime: '23:59',
      }),
    });
    assert.equal(ongoingCreate.status, 201);

    const bookings = (await api('/api/bookings?owner=Nam')).body;
    const pastBooking = bookings.find((b) => b.title === 'Lịch quá khứ không đổi giờ' && b.date === pastDate);
    const ongoingBooking = bookings.find(
      (b) => b.title === 'Lịch đang diễn ra không đổi giờ' && b.date === todayDate,
    );
    assert.ok(pastBooking);
    assert.ok(ongoingBooking);

    for (const target of [pastBooking, ongoingBooking]) {
      const res = await api(`/api/bookings/${target.id}/reschedule`, {
        method: 'PATCH',
        body: JSON.stringify({startTime: '22:00', endTime: '23:00'}),
      });
      assert.equal(res.status, 409);
      assert.ok(res.body.error);

      const after = (await api('/api/bookings?owner=Nam')).body.find((b) => b.id === target.id);
      assert.equal(after.startTime, target.startTime);
      assert.equal(after.endTime, target.endTime);
    }
  });
});
