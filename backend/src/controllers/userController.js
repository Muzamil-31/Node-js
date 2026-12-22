import storage from '../services/uploadService.js';
import User from '../models/User.js';
import asyncHandler from '../middleware/asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';
import { successResponse, paginatedResponse } from '../utils/apiResponse.js';

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
export const getUsers = asyncHandler(async (req, res, next) => {
  const { page, limit, select, sort, ...filter } = req.filters;
  const query = User.find(filter).sort(sort.split(',').join(' '));
  if (select) query.select(select.split(',').join(' '));
  const [users, total] = await Promise.all([
    query.skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter)
  ]);

  return paginatedResponse(res, users, page, limit, total, 'Users retrieved successfully');
});

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private/Admin
export const getUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new ErrorResponse(`User not found with id of ${req.params.id}`, 404));
  }

  return successResponse(res, user, 'User retrieved successfully');
});

// @desc    Create user
// @route   POST /api/users
// @access  Private/Admin
export const createUser = asyncHandler(async (req, res, next) => {
  const user = await User.create(req.body);
  return successResponse(res, user, 'User created successfully', 201);
});

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
export const updateUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id).select('+tokenVersion');

  if (!user) {
    return next(new ErrorResponse(`User not found with id of ${req.params.id}`, 404));
  }

  if (user.id === req.user.id && (req.body.isActive === false || req.body.role === 'user')) {
    throw new ErrorResponse('You cannot disable or demote your own admin account', 400);
  }
  user.set(req.body);
  if (user.isModified('isActive') || user.isModified('role')) {
    if (!user.isModified('password')) user.$inc('tokenVersion', 1);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    user.markModified('resetPasswordToken');
    user.markModified('resetPasswordExpire');
  }
  await user.save();
  return successResponse(res, user, 'User updated successfully');
});

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
export const deleteUser = asyncHandler(async (req, res, next) => {
  if (req.params.id.toLowerCase() === req.user.id) {
    throw new ErrorResponse('You cannot delete your own admin account', 400);
  }
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new ErrorResponse(`User not found with id of ${req.params.id}`, 404));
  }

  await user.deleteOne();
  return successResponse(res, {}, 'User deleted successfully');
});

// @desc    Get user profile
// @route   GET /api/users/profile/me
// @access  Private
export const getProfile = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  return successResponse(res, user, 'Profile retrieved successfully');
});

// @desc    Update user profile
// @route   PUT /api/users/profile/me
// @access  Private
export const updateProfile = asyncHandler(async (req, res, next) => {
  const fieldsToUpdate = {
    name: req.body.name,
    email: req.body.email
  };

  const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
    returnDocument: 'after',
    runValidators: true
  });

  return successResponse(res, user, 'Profile updated successfully');
});

// @desc    Upload user avatar
// @route   PUT /api/users/avatar
// @access  Private
export const uploadAvatar = asyncHandler(async (req, res, next) => {
  const avatar = await storage.uploadAvatar(req.file, req.user.id);
  req.user.avatar = avatar;
  await req.user.save();
  return successResponse(res, { avatar }, 'Avatar updated successfully');
});
