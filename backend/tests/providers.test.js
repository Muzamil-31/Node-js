import test from 'node:test';
import assert from 'node:assert/strict';
import { Writable } from 'node:stream';
import nodemailer from 'nodemailer';
import { v2 as cloudinary } from 'cloudinary';
import mail from '../src/services/emailService.js';
import storage from '../src/services/uploadService.js';

function configure(t, settings) {
  for (const [key, value] of Object.entries(settings)) {
    const original = process.env[key];
    process.env[key] = value;
    t.after(() => {
      if (original === undefined) delete process.env[key];
      else process.env[key] = original;
    });
  }
}

test('reset email uses the configured sender and preserves the single-use code', async t => {
  configure(t, {
    SMTP_HOST: 'mail.example.org', SMTP_PORT: '465', SMTP_USER: 'test',
    SMTP_PASS: 'test', EMAIL_FROM: 'sender@example.org'
  });
  t.mock.method(nodemailer, 'createTransport', options => {
    assert.equal(options.secure, true);
    return { sendMail: async message => message };
  });
  const message = await mail.createMailer()('reader@example.org', 'test-code');
  assert.equal(message.to, 'reader@example.org');
  assert.equal(message.from, 'sender@example.org');
  assert.match(message.text, /test-code/);
  process.env.SMTP_HOST = '';
  assert.throws(() => mail.createMailer(), { statusCode: 503 });
});

test('avatar service validates formats and handles storage responses', async t => {
  configure(t, {
    CLOUDINARY_CLOUD_NAME: 'test', CLOUDINARY_API_KEY: 'test', CLOUDINARY_API_SECRET: 'test'
  });
  const file = { mimetype: 'image/png', buffer: Buffer.from('test') };
  await assert.rejects(storage.uploadAvatar({ mimetype: 'text/html' }, 'abc'), { statusCode: 400 });
  let fail = false;
  t.mock.method(cloudinary.uploader, 'upload_stream', (options, callback) => {
    assert.equal(options.public_id, 'avatars/abc');
    assert.equal(options.resource_type, 'image');
    return new Writable({
      write(data, encoding, done) {
        assert.deepEqual(data, file.buffer);
        if (fail) callback(new Error('Storage unavailable'));
        else callback(null, { secure_url: 'https://example.org/image.png' });
        done();
      }
    });
  });
  assert.equal(await storage.uploadAvatar(file, 'abc'), 'https://example.org/image.png');
  fail = true;
  await assert.rejects(storage.uploadAvatar(file, 'abc'), { statusCode: 502 });
});
