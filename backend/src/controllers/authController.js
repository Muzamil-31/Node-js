import { startSession, endSession, rotateSession } from '../services/sessionService.js';
import crypto from 'node:crypto';
import emailService from '../services/emailService.js';
import User from '../models/User.js';
import asyncHandler from '../middleware/asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';
import { successResponse } from '../utils/apiResponse.js';

const hashToken = token => crypto.createHash('sha256').update(token).digest('hex');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
export const register = asyncHandler(async (req, res, next) => {
  const { name, email, password } = req.body;

  // Check if user exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new ErrorResponse('Email already registered', 400));
  }

  // Create user
  const user = await User.create({
    name,
    email,
    password
  });

  await startSession(user, 201, res);
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Validate email & password
  if (!email || !password) {
    return next(new ErrorResponse('Please provide an email and password', 400));
  }

  // Check for user
  const user = await User.findOne({ email }).select('+password +tokenVersion');
  if (!user?.isActive) {
    return next(new ErrorResponse('Invalid credentials', 401));
  }

  // Check if password matches
  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    return next(new ErrorResponse('Invalid credentials', 401));
  }

  // Update last login
  user.lastLogin = Date.now();
  await user.save();

  await startSession(user, 200, res);
});

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
export const getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  return successResponse(res, user, 'User retrieved successfully');
});

export const refresh = asyncHandler(rotateSession);

export const logout = asyncHandler(async (req, res) => {
  await endSession(req, res);
  return successResponse(res, {}, 'User logged out successfully');
});

// @desc    Update user details
// @route   PUT /api/auth/updatedetails
// @access  Private
export const updateDetails = asyncHandler(async (req, res, next) => {
  const fieldsToUpdate = {
    name: req.body.name,
    email: req.body.email
  };

  const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
    returnDocument: 'after',
    runValidators: true
  });

  return successResponse(res, user, 'User details updated successfully');
});

// @desc    Update password
// @route   PUT /api/auth/updatepassword
// @access  Private
export const updatePassword = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id).select('+password +tokenVersion');

  // Check current password
  if (!(await user.matchPassword(req.body.currentPassword))) {
    return next(new ErrorResponse('Password is incorrect', 401));
  }

  user.password = req.body.newPassword;
  await user.save();

  await startSession(user, 200, res);
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const sendReset = emailService.createMailer();
  const token = crypto.randomBytes(32).toString('hex');
  const resetPasswordToken = hashToken(token);
  const user = await User.findOneAndUpdate(
    { email: req.body.email, isActive: true },
    { resetPasswordToken, resetPasswordExpire: Date.now() + 600000 }
  );
  if (user) {
    try {
      await sendReset(user.email, token);
    } catch {
      await User.updateOne({ _id: user.id, resetPasswordToken },
        { $unset: { resetPasswordToken: 1, resetPasswordExpire: 1 } });
      throw new ErrorResponse('Email delivery failed', 502);
    }
  }
  return successResponse(res, {}, 'If the account exists, a reset email will be sent');
});

export const resetPassword = asyncHandler(async (req, res) => {
  const filter = {
    resetPasswordToken: hashToken(req.params.resettoken),
    resetPasswordExpire: { $gt: new Date() },
    isActive: true
  };
  const user = await User.findOne(filter).select('+tokenVersion +resetPasswordToken +resetPasswordExpire');
  if (!user) throw new ErrorResponse('Invalid or expired token', 400);
  // Require the same unconsumed token when the password hash is written.
  user.$where = filter;
  user.password = req.body.password;
  try {
    await user.save();
  } catch (error) {
    if (error.name === 'DocumentNotFoundError' || error.name === 'VersionError') {
      throw new ErrorResponse('Invalid or expired token', 400);
    }
    throw error;
  }
  await startSession(user, 200, res);
});
