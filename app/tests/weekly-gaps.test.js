import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

test('G1 (Mục 4.1): số tuần lặp ngoài khoảng 2..12 hoặc không nguyên thì trả 400 và không lưu', async () => {
  for (const badWeeks of [1, 13, 2.5]) {
    const title = `Chuỗi lỗi ${badWeeks}`;
    const response = await app.book({
      date: '2099-07-06',
      title,
      repeatWeekly: true,
      weeks: badWeeks,
    });
    assert.equal(response.status, 400, `weeks=${badWeeks} phải trả 400`);
    const saved = (await app.listBookings()).filter((item) => item.title === title);
    assert.equal(saved.length, 0, `weeks=${badWeeks} không được lưu bản ghi nào`);
  }
});

test('G2a (Mục 5.2): trùng một phần tuần và chọn skipConflicts=true thì chỉ đặt các tuần còn trống', async () => {
  assert.equal((await app.book({date: '2099-08-10', title: 'Lịch giữ chỗ'})).status, 201);

  const response = await app.book({
    date: '2099-08-03',
    title: 'Họp định kỳ bỏ tuần trùng',
    repeatWeekly: true,
    weeks: 3,
    skipConflicts: true,
  });

  assert.equal(response.status, 201);
  assert.equal(response.body.createdCount, 2);
  assert.deepEqual(response.body.dates, ['2099-08-03', '2099-08-17']);

  const all = await app.listBookings();
  const created = all.filter((item) => item.title === 'Họp định kỳ bỏ tuần trùng');
  assert.deepEqual(created.map((item) => item.date), ['2099-08-03', '2099-08-17']);
  assert.ok(created.every((item) => item.status === 'booked' && item.seriesId === response.body.seriesId));
  const blocker = all.find((item) => item.title === 'Lịch giữ chỗ');
  assert.equal(blocker.status, 'booked');
});

test('G2b (Mục 5.3): trùng toàn bộ các tuần thì trả 409, không báo partialConflict và không lưu', async () => {
  assert.equal((await app.book({date: '2099-08-24', title: 'Chặn toàn bộ 1'})).status, 201);
  assert.equal((await app.book({date: '2099-08-31', title: 'Chặn toàn bộ 2'})).status, 201);

  const response = await app.book({
    date: '2099-08-24',
    title: 'Chuỗi trùng hết',
    repeatWeekly: true,
    weeks: 2,
    skipConflicts: true,
  });

  assert.equal(response.status, 409);
  assert.notEqual(response.body.partialConflict, true);
  const saved = (await app.listBookings()).filter((item) => item.title === 'Chuỗi trùng hết');
  assert.equal(saved.length, 0);
});

test('G3 (Mục 5.6): hủy các buổi còn lại từ tuần 2 giữ nguyên tuần 1 và hủy tuần 2, tuần 3', async () => {
  const created = await app.book({
    date: '2099-09-07',
    title: 'Họp hủy nửa sau',
    repeatWeekly: true,
    weeks: 3,
  });
  assert.equal(created.status, 201);

  const beforeCancel = (await app.listBookings()).filter((item) => item.title === 'Họp hủy nửa sau');
  assert.equal(beforeCancel.length, 3);
  const [week1, week2, week3] = beforeCancel;

  const cancelRes = await app.api(`/api/bookings/${week2.id}/cancel`, 'PATCH', {scope: 'following'});
  assert.equal(cancelRes.status, 200);
  assert.deepEqual(cancelRes.body.cancelledIds, [week2.id, week3.id]);

  const afterCancel = (await app.listBookings()).filter((item) => item.title === 'Họp hủy nửa sau');
  assert.equal(afterCancel.find((item) => item.id === week1.id).status, 'booked');
  assert.equal(afterCancel.find((item) => item.id === week2.id).status, 'cancelled');
  assert.equal(afterCancel.find((item) => item.id === week3.id).status, 'cancelled');
});
