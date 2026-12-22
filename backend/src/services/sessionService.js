import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ErrorResponse from '../utils/errorResponse.js';

const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const unauthorized = () => new ErrorResponse('Please sign in again', 401);

function issue(res, status, user, sid, secret, expiresAt) {
  const { cookie } = res.app.locals;
  const token = user.getSignedJwtToken(sid);
  res.status(status)
    .cookie('token', token, { ...cookie, expires: new Date(jwt.decode(token).exp * 1000) })
    .cookie('refresh', [user.id, sid, secret].join('.'), { ...cookie, path: '/api/auth', expires: expiresAt })
    .json({
      success: true,
      ...(res.locals.includeAccessToken && { token }),
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
}

export async function startSession(user, status, res) {
  const sid = crypto.randomBytes(16).toString('hex');
  const secret = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 86400000);
  const session = { sid, digest: hash(secret), expiresAt, version: user.tokenVersion };
  const result = await User.updateOne(
    { _id: user.id, isActive: true, tokenVersion: user.tokenVersion },
    { $push: { sessions: { $each: [session], $slice: -10 } } }
  );
  if (!result.matchedCount) throw unauthorized();
  issue(res, status, user, sid, secret, expiresAt);
}

function parseRefresh(value) {
  if (!/^[a-f0-9]{24}\.[a-f0-9]{32}\.[a-f0-9]{64}$/.test(value)) return null;
  const [id, sid, secret] = value.split('.');
  return { id, sid, digest: hash(secret) };
}

export async function rotateSession(req, res) {
  const current = parseRefresh(req.cookies.refresh);
  if (!current) throw unauthorized();
  const { id, sid, digest } = current;
  const secret = crypto.randomBytes(32).toString('hex');
  // Replace the digest atomically so a refresh cookie can only be used once.
  const user = await User.findOneAndUpdate({
    _id: id, isActive: true,
    sessions: { $elemMatch: { sid, digest, expiresAt: { $gt: new Date() } } }
  }, { $set: { 'sessions.$.digest': hash(secret) } }, { returnDocument: 'after' }).select('+sessions +tokenVersion');
  const session = user?.sessions.find(item => item.sid === sid);
  if (!session || session.version !== user.tokenVersion) throw unauthorized();
  issue(res, 200, user, sid, secret, session.expiresAt);
}

export async function endSession(req, res) {
  const current = parseRefresh(req.cookies.refresh);
  if (current) {
    const { id, sid, digest } = current;
    await User.updateOne({ _id: id }, { $pull: { sessions: { sid, digest } } });
  }
  const access = req.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1] || req.cookies.token;
  if (access) {
    let claims;
    try {
      claims = jwt.verify(access, process.env.JWT_SECRET, { algorithms: ['HS256'], ignoreExpiration: true });
    } catch {
      // Clear invalid cookies too.
    }
    if (claims?.sid) {
      await User.updateOne({ _id: claims.id }, { $pull: { sessions: { sid: claims.sid } } });
    }
  }
  const { cookie } = res.app.locals;
  res.clearCookie('token', cookie).clearCookie('refresh', { ...cookie, path: '/api/auth' });
}
