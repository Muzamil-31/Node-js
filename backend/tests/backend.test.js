import { once } from 'node:events';
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import email from '../src/services/emailService.js';
import storage from '../src/services/uploadService.js';
import User from '../src/models/User.js';
import app, { createApp } from '../src/app.js';
import { promoteFirstAdmin } from '../src/services/adminService.js';

test('authentication, recovery, avatars, user CRUD and student permissions and persistence', async t => {
  process.env.JWT_SECRET = crypto.randomBytes(32).toString('hex');
  const dbName = 'users_test_' + crypto.randomUUID().replaceAll('-', '');
  await mongoose.connect('mongodb://127.0.0.1:27017/' + dbName, { serverSelectionTimeoutMS: 3000 });
  t.after(async () => {
    try {
      if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase();
    } finally {
      await mongoose.disconnect();
    }
  });
  await User.init();
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port + '/api/';
  const origin = process.env.CLIENT_URL || 'http://localhost:5173';
  const preflight = await fetch(base + 'students', {
    method: 'OPTIONS',
    headers: { origin, 'Access-Control-Request-Method': 'PUT', 'Access-Control-Request-Headers': 'content-type' }
  });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), origin);
  assert.equal(preflight.headers.get('access-control-allow-credentials'), 'true');
  const foreign = await fetch(base + 'auth/refresh', { method: 'POST', headers: { origin: 'https://example.org' } });
  assert.equal(foreign.status, 403);
  async function request(method, path, status, body, token, cookie) {
    const headers = { origin };
    if (token) headers.authorization = 'Bearer ' + token;
    if (cookie) headers.cookie = cookie;
    if (body && !(body instanceof FormData)) {
      headers['content-type'] = 'application/json';
      body = JSON.stringify(body);
    }
    const response = await fetch(base + path, { method, headers, body });
    assert.equal(response.headers.get('cache-control'), 'no-store');
    const result = response.status === 204 ? {} : await response.json();
    if (status) assert.equal(response.status, status, path + ' ' + result.message);
    if (response.ok) assert.doesNotMatch(JSON.stringify(result), /"(password|sessions|tokenVersion|resetPasswordToken)":/);
    return { ...result, status: response.status, cookie: response.headers.getSetCookie().map(value => value.split(';')[0]).join('; ') };
  }

  const credentials = { email: 'test@example.org', password: 'testPass1' };
  const account = { ...credentials, name: 'Test User' };
  await request('POST', 'auth/register', 400, { ...account, role: 'admin' });
  const registered = await request('POST', 'auth/register', 201, account);
  await request('GET', 'auth/me', 200, null, null, registered.cookie);
  await request('GET', 'users', 401);
  await request('GET', 'users', 403, null, registered.token);
  await request('POST', 'auth/login', 200, credentials);
  await request('POST', 'auth/login', 200, credentials);
  await t.test('production browser sessions use secure cookies only and revoke on logout', async sub => {
    const origin = 'https://school.example';
    const production = createApp({ NODE_ENV: 'production', CLIENT_URL: origin, TRUSTED_PROXIES: '127.0.0.1' });
    const listener = production.listen(0, '127.0.0.1');
    sub.after(() => listener.close());
    await once(listener, 'listening');
    const url = 'http://127.0.0.1:' + listener.address().port + '/api/auth/';
    const headers = { origin, 'x-forwarded-proto': 'https', 'content-type': 'application/json' };
    const login = await fetch(url + 'login', { method: 'POST', headers, body: JSON.stringify(credentials) });
    assert.equal(login.status, 200);
    assert.equal(login.headers.get('access-control-allow-origin'), origin);
    assert.equal(login.headers.get('access-control-allow-credentials'), 'true');
    assert.equal('token' in await login.json(), false);
    const cookies = login.headers.getSetCookie();
    assert.equal(cookies.length, 2);
    for (const value of cookies) {
      for (const flag of ['HttpOnly', 'Secure', 'SameSite=Lax']) assert.ok(value.includes('; ' + flag));
      assert.ok(value.includes(value.startsWith('refresh=') ? 'Path=/api/auth;' : 'Path=/;'));
    }
    headers.cookie = cookies.map(value => value.split(';')[0]).join('; ');
    const refresh = await fetch(url + 'refresh', { method: 'POST', headers });
    assert.equal(refresh.status, 200);
    assert.equal('token' in await refresh.json(), false);
    headers.cookie = refresh.headers.getSetCookie().map(value => value.split(';')[0]).join('; ');
    assert.equal((await fetch(url + 'me', { headers })).status, 200);
    const logout = await fetch(url + 'logout', { method: 'POST', headers });
    assert.equal(logout.status, 200);
    assert.equal(logout.headers.getSetCookie().length, 2);
    assert.equal((await fetch(url + 'me', { headers })).status, 401);
    assert.equal((await fetch(url + 'refresh', { method: 'POST', headers })).status, 401);
    const clientHeaders = { 'x-forwarded-proto': 'https', 'content-type': 'application/json' };
    const direct = await fetch(url + 'login', {
      method: 'POST', headers: clientHeaders, body: JSON.stringify(credentials)
    });
    assert.equal(direct.status, 200);
    const session = await direct.json();
    assert.equal(typeof session.token, 'string');
    clientHeaders.authorization = 'Bearer ' + session.token;
    assert.equal((await fetch(url + 'me', { headers: clientHeaders })).status, 200);
    assert.equal((await fetch(url + 'logout', { method: 'POST', headers: clientHeaders })).status, 200);
  });
  await request('PUT', 'users/profile/me', 400, { role: 'admin' }, registered.token);
  const updated = await request('PUT', 'users/profile/me', 200, { name: 'Updated' }, registered.token);
  assert.equal(updated.data.name, 'Updated');
  const details = await request('PUT', 'auth/updatedetails', 200, { name: 'Edited' }, registered.token);
  assert.equal(details.data.name, 'Edited');
  await request('PUT', 'users/avatar', 400, null, registered.token);
  const large = new FormData();
  large.append('avatar', new Blob([new Uint8Array(2097153)], { type: 'image/png' }), 'large.png');
  await request('PUT', 'users/avatar', 413, large, registered.token);
  t.mock.method(storage, 'uploadAvatar', async file => {
    assert.equal(file.mimetype, 'image/png');
    return 'https://example.org/avatar.png';
  });
  const form = new FormData();
  form.append('avatar', new Blob(['test'], { type: 'image/png' }), 'avatar.png');
  await request('PUT', 'users/avatar', 200, form, registered.token);
  await t.test('avatar limit runs before storage and applies per account', async () => {
    const invalid = new FormData();
    invalid.append('unexpected', 'field');
    for (let i = 0; i < 7; i++) await request('PUT', 'users/avatar', 400, invalid, registered.token);
    await request('PUT', 'users/avatar', 429, form, registered.token);
    assert.equal(storage.uploadAvatar.mock.callCount(), 1);
  });
  const profile = await request('GET', 'users/profile/me', 200, null, registered.token);
  assert.equal(profile.data.avatar, 'https://example.org/avatar.png');

  let reset;
  t.mock.method(email, 'createMailer', () => async (to, token) => { reset = token; });
  const forgot = await request('POST', 'auth/forgotpassword', 200, { email: account.email });
  assert.ok(reset && !JSON.stringify(forgot).includes(reset));
  const redeem = () => request('PUT', 'auth/resetpassword/' + reset, null, { password: 'newPass1' });
  const results = await Promise.all([redeem(), redeem()]);
  assert.deepEqual(results.map(r => r.status).sort(), [200, 400]);
  await request('GET', 'auth/me', 401, null, registered.token);
  await request('POST', 'auth/refresh', 401, null, null, registered.cookie);
  await request('POST', 'auth/forgotpassword', 200, { email: account.email });
  const changed = await request('PUT', 'auth/updatepassword', 200,
    { currentPassword: 'newPass1', newPassword: 'otherPass' }, results.find(r => r.token).token);
  assert.equal((await redeem()).status, 400);
  await request('GET', 'auth/me', 200, null, changed.token);
  const refresh = changed.cookie.split('; ').find(c => c.startsWith('refresh='));
  const rotated = await request('POST', 'auth/refresh', 200, null, null, refresh);
  await request('POST', 'auth/refresh', 401, null, null, refresh);
  await request('POST', 'auth/logout', 200, null, rotated.token);
  await request('GET', 'auth/me', 401, null, rotated.token);
  await request('POST', 'auth/refresh', 401, null, null, rotated.cookie);
  const reader = await request('POST', 'auth/login', 200, { email: account.email, password: 'otherPass' });

  const admin = await User.create({ ...account, email: 'admin@example.org' });
  await promoteFirstAdmin(admin.id);
  await assert.rejects(promoteFirstAdmin(registered.user.id), { statusCode: 409 });
  const { token } = await request('POST', 'auth/login', 200, { email: admin.email, password: credentials.password });
  await request('DELETE', 'users/' + admin.id, 400, null, token);
  await request('PUT', 'users/' + admin.id, 400, { role: 'user' }, token);
  const student = { name: 'Student', email: 'student@example.org', age: 20, course: 'Math', gpa: 0 };
  await request('GET', 'students', 401);
  await request('POST', 'students', 403, student, reader.token);
  await request('POST', 'students', 400, { ...student, age: 14 }, token);
  const record = await request('POST', 'students', 201, student, token);
  const studentPath = 'students/' + record.data._id;
  await request('POST', 'students', 409, { ...student, email: student.email.toUpperCase() }, token);
  await request('GET', 'students/invalid', 400, null, reader.token);
  await request('PUT', studentPath, 403, { age: 22 }, reader.token);
  await request('DELETE', studentPath, 403, null, reader.token);
  await request('PUT', studentPath, 400, { gpa: 5 }, token);
  assert.equal((await request('PUT', studentPath, 200, { age: 22 }, token)).data.age, 22);
  await mongoose.disconnect();
  await mongoose.connect('mongodb://127.0.0.1:27017/' + dbName);
  const saved = await request('GET', studentPath, 200, null, reader.token);
  assert.equal(saved.data.age, 22);
  assert.equal(saved.data.gpa, 0);
  assert.equal((await request('GET', 'students', 200, null, reader.token)).data.length, 1);
  await request('DELETE', studentPath, 204, null, token);
  await request('GET', studentPath, 404, null, reader.token);
  await request('GET', 'users?select=password', 400, null, token);
  const list = await request('GET', 'users?role=user&limit=1', 200, null, token);
  assert.equal(list.pagination.total, 1);
  const emailAddress = 'third@example.org';
  const created = await request('POST', 'users', 201, { ...account, email: emailAddress }, token);
  const path = 'users/' + created.data._id;
  await request('GET', path, 200, null, token);
  await request('PUT', path, 200, { password: 'updatedPassword' }, token);
  const login = { email: emailAddress, password: 'updatedPassword' };
  const third = await request('POST', 'auth/login', 200, login);
  await request('PUT', 'users/avatar', 413, large, third.token);
  await request('PUT', path, 200, { isActive: false }, token);
  await request('GET', 'auth/me', 401, null, third.token);
  await request('POST', 'auth/refresh', 401, null, null, third.cookie);
  await request('POST', 'auth/login', 401, login);
  await t.test('reactivation and role changes cannot restore revoked sessions', async () => {
    await request('PUT', path, 200, { isActive: true }, token);
    await request('GET', 'auth/me', 401, null, third.token);
    const active = await request('POST', 'auth/login', 200, login);
    await request('PUT', path, 200, { role: 'admin' }, token);
    await request('GET', 'auth/me', 401, null, active.token);
    await request('POST', 'auth/refresh', 401, null, null, active.cookie);
  });
  await request('DELETE', path, 200, null, token);
  await request('GET', path, 404, null, token);
  await request('POST', 'auth/logout', 200, null, null, reader.cookie);
  await request('GET', 'auth/me', 401, null, null, reader.cookie);
  await request('POST', 'auth/refresh', 401, null, null, reader.cookie);
});
