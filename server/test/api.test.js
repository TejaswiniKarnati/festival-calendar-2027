// Needs a running MongoDB. Uses its own database, which it empties. Never calls the real AI.
import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';

Object.assign(process.env, { NODE_ENV: 'test', SMTP_HOST: '', GEMINI_API_KEY: '', ADMIN_EMAILS: 'owner@example.com', AI_DAILY_LIMIT: '14' });
const { createApp } = await import('../src/app.js');
const { ai } = await import('../src/ai.js');
const { ownerKey } = await import('../src/auth.js');
const { HttpError } = await import('../src/http.js');
const { DayCount, LoginCode, Page, User } = await import('../src/models.js');
const models = [DayCount, LoginCode, Page, User];

let server, base, painted;
const jpeg = (n) => `data:image/jpeg;base64,${Buffer.from([0xff, 0xd8, 0xff, 0xe0, n]).toString('base64')}`;
const ALL = Array.from({ length: 12 }, (_, i) => i + 1);

before(async () => {
  await mongoose.connect(process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/festival-calendar-2027-test', { serverSelectionTimeoutMS: 5000 });
  await Promise.all(models.map((m) => m.init()));
  server = createApp().listen(0);
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(async () => { server?.close(); await mongoose.disconnect(); });
beforeEach(async () => {
  await Promise.all(models.map((m) => m.deleteMany({})));
  painted = 0;
  ai.enabled = true;
  ai.restyle = async () => { painted += 1; return { data: Buffer.from('art'), type: 'image/jpeg' }; };
});

async function call(method, path, body, cookie) {
  const res = await fetch(base + path, {
    method, headers: { 'Content-Type': 'application/json', ...(cookie && { Cookie: cookie }) }, body: body && JSON.stringify(body),
  });
  const text = await res.text();
  let data = text;
  try { data = JSON.parse(text); } catch { /* a picture or a CSV */ }
  return { status: res.status, data, cookie: res.headers.get('set-cookie')?.split(';')[0] };
}
async function login(email, name) {
  const { data } = await call('POST', '/auth/code', { email });
  const { cookie } = await call('POST', '/auth/verify', { email, code: data.devCode });
  if (name) await call('PUT', '/auth/me', { name }, cookie);
  return cookie;
}

test('five wrong codes use the code up', async () => {
  const { data } = await call('POST', '/auth/code', { email: 'a@example.com' });
  const wrong = data.devCode === '000000' ? '000001' : '000000';
  for (let i = 0; i < 5; i++) assert.equal((await call('POST', '/auth/verify', { email: 'a@example.com', code: wrong })).status, 400);
  assert.equal((await call('POST', '/auth/verify', { email: 'a@example.com', code: data.devCode })).status, 400);
  assert.equal(ownerKey('ravi.k+2@gmail.com'), ownerKey('ravik@googlemail.com'));
});

test('login is needed, and bad uploads are refused', async () => {
  assert.equal((await call('GET', '/calendar')).status, 401);
  assert.equal((await call('GET', '/calendar/1/photo')).status, 401);
  const a = await login('a@example.com');
  const fake = `data:image/jpeg;base64,${Buffer.from('not a photo').toString('base64')}`;
  assert.equal((await call('POST', '/calendar/photos', { photo: fake, months: [1] }, a)).status, 400);
  assert.equal((await call('POST', '/calendar/photos', { photo: jpeg(1), months: [13] }, a)).status, 400);
  assert.equal((await call('POST', '/calendar/3/art', {}, a)).status, 400, 'no photo yet');
});

test('one photo fills the year, a month can be swapped, and people see only their own', async () => {
  const [a, b] = [await login('a@example.com'), await login('b@example.com')];
  await call('POST', '/calendar/photos', { photo: jpeg(1), months: ALL }, a);
  assert.equal((await call('GET', '/calendar', undefined, a)).data.pages.length, 12);
  assert.equal((await call('POST', '/calendar/5/art', {}, a)).data.page.state, 'art');
  assert.equal((await call('GET', '/calendar/5/art', undefined, a)).data, 'art');
  assert.equal((await call('GET', '/calendar/5/art', undefined, b)).status, 404);
  await call('POST', '/calendar/photos', { photo: jpeg(2), months: [5] }, a);
  assert.equal((await call('GET', '/calendar', undefined, a)).data.pages[4].state, 'photo');
});

test('AI pictures are limited per month and per day, even with many clicks at once', async () => {
  const a = await login('a@example.com');
  await call('POST', '/calendar/photos', { photo: jpeg(1), months: ALL }, a);
  await Promise.all(Array.from({ length: 6 }, () => call('POST', '/calendar/1/art', {}, a)));
  assert.ok(painted >= 1 && painted <= 2, `painted ${painted}`);
  while ((await call('POST', '/calendar/1/art', {}, a)).status === 200);
  assert.equal(painted, 2, 'two per month');
  await call('DELETE', '/calendar', undefined, a);
  await call('POST', '/calendar/photos', { photo: jpeg(1), months: ALL }, a);
  assert.equal((await call('POST', '/calendar/1/art', {}, a)).status, 429, 'deleting does not reset the limit');
  const results = await Promise.all(ALL.slice(1).map((m) => call('POST', `/calendar/${m}/art`, {}, a)));
  assert.deepEqual(results.map((r) => r.status), Array(11).fill(200));
  assert.equal((await call('POST', '/calendar/2/art', {}, a)).status, 200);
  assert.equal(painted, 14);
  assert.equal((await call('POST', '/calendar/3/art', {}, a)).status, 429, 'daily limit');
  assert.equal(painted, 14);
});

test('an AI breakdown gives the try back, and a refused photo does not', async () => {
  const a = await login('a@example.com');
  await call('POST', '/calendar/photos', { photo: jpeg(1), months: [1] }, a);
  const left = async () => (await call('GET', '/calendar', undefined, a)).data.pages[0].triesLeft;
  ai.restyle = async () => { throw new HttpError(502, 'down'); };
  assert.equal((await call('POST', '/calendar/1/art', {}, a)).status, 502);
  assert.equal(await left(), 2);
  ai.restyle = async () => { throw new HttpError(422, 'refused'); };
  assert.equal((await call('POST', '/calendar/1/art', {}, a)).status, 422);
  assert.equal(await left(), 1);
});

test('a photo swapped while the AI is painting wins', async () => {
  const a = await login('a@example.com');
  await call('POST', '/calendar/photos', { photo: jpeg(1), months: [1] }, a);
  ai.restyle = async () => {
    await call('POST', '/calendar/photos', { photo: jpeg(2), months: [1] }, a);
    return { data: Buffer.from('old'), type: 'image/jpeg' };
  };
  assert.equal((await call('POST', '/calendar/1/art', {}, a)).data.page.state, 'photo');
});

test('deleting removes the pictures', async () => {
  const a = await login('a@example.com');
  await call('POST', '/calendar/photos', { photo: jpeg(1), months: [1] }, a);
  await call('DELETE', '/calendar', undefined, a);
  assert.equal((await call('GET', '/calendar', undefined, a)).data.pages.length, 0);
  assert.equal((await call('GET', '/calendar/1/photo', undefined, a)).status, 404);
});

test('only the owner gets the user login file', async () => {
  const a = await login('a@example.com', '=HYPERLINK("x")');
  const owner = await login('owner@example.com', 'Raja');
  assert.equal((await call('GET', '/admin/users.csv')).status, 401);
  assert.equal((await call('GET', '/admin/users.csv', undefined, a)).status, 403);
  const { data } = await call('GET', '/admin/users.csv', undefined, owner);
  assert.match(data, /"Raja","owner@example.com"/);
  assert.match(data, /"'=HYPERLINK\(""x""\)"/, 'formulas are defused');
});
