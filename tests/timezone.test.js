import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {getCurrentLocalDateTime} from '../src/date.js';
import {startServer} from './server-helper.js';

const ZONES = ['UTC', 'Asia/Ho_Chi_Minh', 'America/New_York', 'Pacific/Auckland'];

// A booking that started this very minute in Vietnam. 23:58 is the latest start that still leaves room for an end time.
const startedInVietnam = () => {
  const vietnamNow = new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString();
  const time = vietnamNow.slice(11, 16);
  return {date: vietnamNow.slice(0, 10), startTime: time > '23:58' ? '23:58' : time, endTime: '23:59'};
};

describe('Vietnam time on any server time zone', () => {
  for (const zone of ZONES) {
    it(`reads the current time as Vietnam time when the machine is in ${zone}`, () => {
      const original = process.env.TZ;
      process.env.TZ = zone;
      try {
        // The exact moment in docs/incident.md.
        assert.deepEqual(getCurrentLocalDateTime(new Date('2026-12-11T03:30:00Z')), {date: '2026-12-11', time: '10:30'});
        // Past midnight in Vietnam while UTC is still on the previous day.
        assert.deepEqual(getCurrentLocalDateTime(new Date('2026-12-31T18:05:00Z')), {date: '2027-01-01', time: '01:05'});
      } finally {
        if (original === undefined) delete process.env.TZ;
        else process.env.TZ = original;
      }
    });
  }

  it('refuses to cancel or move a started booking when the server runs in UTC', async () => {
    const server = await startServer({TZ: 'UTC'});
    try {
      const created = await server.api('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({roomId: 1, owner: 'Nam', title: 'Đã bắt đầu', ...startedInVietnam()}),
      });
      assert.equal(created.status, 201);
      const find = async () => (await server.api('/api/bookings')).body.find((booking) => booking.title === 'Đã bắt đầu');
      const before = await find();

      const moved = await server.api(`/api/bookings/${before.id}/reschedule`, {
        method: 'PATCH',
        body: JSON.stringify({startTime: '22:00', endTime: '23:00'}),
      });
      const cancelled = await server.api(`/api/bookings/${before.id}/cancel`, {method: 'PATCH', body: '{}'});
      assert.deepEqual({moved: moved.status, cancelled: cancelled.status}, {moved: 409, cancelled: 409});
      assert.deepEqual(await find(), before);
    } finally {
      await server.stop();
    }
  });
});
