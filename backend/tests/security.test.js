import test from 'node:test';
import assert from 'node:assert/strict';
import { once, EventEmitter } from 'node:events';
import { createApp } from '../src/app.js';
import { limit, apiLimit } from '../src/middleware/rateLimit.js';
import email from '../src/services/emailService.js';
import User from '../src/models/User.js';

const origin = 'https://client.example';
const production = { NODE_ENV: 'production', CLIENT_URL: origin };

async function localApi(t, env) {
  const server = createApp(env).listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  return 'http://127.0.0.1:' + server.address().port + '/api/';
}

test('production validates origins and rejects blanket proxy trust', () => {
  for (const CLIENT_URL of ['', '*', 'http://client.example', origin + '/app']) {
    assert.throws(() => createApp({ ...production, CLIENT_URL }));
  }
  for (const TRUSTED_PROXIES of ['true', '1', '0.0.0.0/0', '::/0']) {
    assert.throws(() => createApp({ ...production, TRUSTED_PROXIES }));
  }
});

test('untrusted forwarded HTTPS, foreign origins and originless cookie writes are rejected', async t => {
  const direct = await localApi(t, production);
  const base = await localApi(t, { ...production, TRUSTED_PROXIES: '127.0.0.1/32' });
  const post = (url, headers) => fetch(url + 'auth/refresh', {
    method: 'POST', headers: { 'x-forwarded-proto': 'https', ...headers }
  });
  assert.equal((await post(direct, { origin })).status, 403);
  assert.equal((await post(base, { origin: 'https://other.example' })).status, 403);
  assert.equal((await post(base, { origin: 'null' })).status, 403);
  assert.equal((await post(base, { cookie: 'refresh=invalid', 'content-type': 'application/json' })).status, 403);
  assert.equal((await post(base, { origin })).status, 401);
});

test('auth routes enforce independent limits, return retry guidance and allow preflight', async t => {
  const base = await localApi(t, { ...production, TRUSTED_PROXIES: '127.0.0.1' });
  const headers = { origin, 'x-forwarded-proto': 'https', 'x-forwarded-for': '192.0.2.4' };
  for (const [path, count, status] of [
    ['login', 20, 400], ['register', 10, 400], ['forgotpassword', 10, 400],
    ['resetpassword/invalid', 12, 400], ['refresh', 120, 401]
  ]) {
    const url = base + 'auth/' + path;
    const send = () => fetch(url, { headers, method: path.startsWith('reset') ? 'PUT' : 'POST' });
    for (let i = 0; i < count; i++) {
      const result = await send();
      assert.equal(result.status, status, path);
      await result.text();
    }
    const blocked = await send();
    assert.equal(blocked.status, 429);
    assert.ok(Number(blocked.headers.get('retry-after')) > 0);
    assert.equal(blocked.headers.get('cache-control'), 'no-store');
    assert.match((await blocked.json()).message, /Too many/);
    assert.equal((await fetch(url, { headers, method: 'OPTIONS' })).status, 204);
  }
  headers['x-forwarded-for'] = '192.0.2.5';
  assert.equal((await fetch(base + 'auth/login', { method: 'POST', headers })).status, 400);
});

test('forgot-password caps normalized email across IPs before sending mail', async t => {
  const base = await localApi(t, { ...production, TRUSTED_PROXIES: '127.0.0.1' });
  t.mock.method(User, 'findOneAndUpdate', async () => null);
  const mail = t.mock.method(email, 'createMailer', () => async () => {});
  for (let i = 0; i < 4; i++) {
    const result = await fetch(base + 'auth/forgotpassword', {
      method: 'POST',
      headers: { origin, 'x-forwarded-proto': 'https', 'x-forwarded-for': '192.0.2.' + (10 + i),
        'content-type': 'application/json' },
      body: JSON.stringify({ email: i === 3 ? ' TEST@SCHOOL.EXAMPLE ' : 'test@school.example' })
    });
    assert.equal(result.status, i === 3 ? 429 : 200);
  }
  assert.equal(mail.mock.callCount(), 3);
});

function attempt(check, ip, path = '/students') {
  const res = Object.assign(new EventEmitter(), {
    statusCode: 200, set() {}, status(code) { this.statusCode = code; return this; }, json() {}
  });
  check({ ip, path, method: 'POST' }, res, () => res.emit('finish'));
  return res.statusCode;
}

test('reset errors keep the reset code out of application logs and responses', async t => {
  const base = await localApi(t, { CLIENT_URL: origin });
  const code = 'b'.repeat(64);
  const log = t.mock.method(console, 'error', () => {});
  t.mock.method(User, 'findOne', () => { throw new Error('Sensitive context ' + code); });
  const result = await fetch(base + 'auth/resetpassword/' + code, {
    method: 'PUT', headers: { origin, 'content-type': 'application/json' },
    body: JSON.stringify({ password: 'sample-password' })
  });
  assert.equal(result.status, 500);
  assert.equal((await result.text()).includes(code), false);
  assert.deepEqual(log.mock.calls.map(call => call.arguments), [['Request failed', 'Error']]);
});

test('general quota leaves refresh available even on a busy network', () => {
  for (let i = 0; i < 600; i++) assert.equal(attempt(apiLimit, '192.0.2.6'), 200);
  assert.equal(attempt(apiLimit, '192.0.2.6'), 429);
  assert.equal(attempt(apiLimit, '192.0.2.6', '/auth/refresh'), 200);
});

test('windows expire, group IPv6 addresses and refund successful logins', t => {
  let now = 0;
  t.mock.method(Date, 'now', () => now);
  const check = limit(1, 1, 'attempts');
  assert.equal(attempt(check, '2001:db8::1'), 200);
  assert.equal(attempt(check, '2001:db8::2'), 429);
  now = 60000;
  assert.equal(attempt(check, '2001:db8::2'), 200);
  const login = limit(1, 1, 'login attempts', undefined, true);
  assert.equal(attempt(login, '192.0.2.7'), 200);
  assert.equal(attempt(login, '192.0.2.7'), 200);
});
