// Usage: node repro05.mjs <port>
const base = `http://127.0.0.1:${process.argv[2]}`;
const vn = (offsetMin) => new Date(Date.now() + 7 * 3600e3 + offsetMin * 60e3).toISOString();
const call = async (path, options = {}) => {
  const r = await fetch(base + path, {headers: {'content-type': 'application/json'}, ...options});
  return {status: r.status, body: await r.json()};
};
for (let i = 0; i < 50; i += 1) { try { await call('/api/health'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
const start = vn(-90), end = vn(-30);
if (start.slice(0, 10) !== end.slice(0, 10)) throw new Error('Qua nửa đêm giờ Việt Nam, chạy lại sau 01:30');
const booking = {roomId: 1, owner: 'Nam', title: 'Lich da hop xong', date: start.slice(0, 10), startTime: start.slice(11, 16), endTime: end.slice(11, 16)};
console.log('Bay gio (UTC):      ', new Date().toISOString());
console.log('Bay gio (Viet Nam): ', vn(0).slice(0, 16));
console.log('Dat lich da ket thuc:', JSON.stringify(booking));
console.log('POST ->', (await call('/api/bookings', {method: 'POST', body: JSON.stringify(booking)})).status);
const list = (await call('/api/bookings?owner=Nam')).body;
const id = list.filter((b) => b.title === booking.title).at(-1).id;
const move = await call(`/api/bookings/${id}/reschedule`, {method: 'PATCH', body: JSON.stringify({startTime: '23:00', endTime: '23:30'})});
console.log(`PATCH /${id}/reschedule ->`, move.status, JSON.stringify(move.body));
const cancel = await call(`/api/bookings/${id}/cancel`, {method: 'PATCH', body: '{}'});
console.log(`PATCH /${id}/cancel ->`, cancel.status, JSON.stringify(cancel.body));
