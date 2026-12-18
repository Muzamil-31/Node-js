import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import asyncHandler from './asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';

export const protect = asyncHandler(async (req, res, next) => {
  const header = req.get('authorization');
  const token = header ? /^Bearer (\S+)$/i.exec(header)?.[1] : req.cookies.token;
  const unauthorized = new ErrorResponse('Authentication required', 401);
  if (!token) throw unauthorized;
  let claims;
  try {
    claims = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw unauthorized;
  }
  if (!/^[a-f0-9]{24}$/i.test(claims.id)) throw unauthorized;
  if (!/^[a-f0-9]{32}$/.test(claims.sid)) throw unauthorized;
  const user = await User.findOne({
    _id: claims.id,
    sessions: { $elemMatch: { sid: claims.sid, expiresAt: { $gt: new Date() } } }
  }).select('+tokenVersion');
  if (!user?.isActive || user.tokenVersion !== claims.version) throw unauthorized;
  req.user = user;
  next();
});

export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) return next(new ErrorResponse('Access denied', 403));
  next();
};
