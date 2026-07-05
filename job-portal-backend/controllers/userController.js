import User from '../models/User.js';
import asyncHandler from '../middleware/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { successResponse } from '../utils/response.js';
import { deleteFromCloudinary } from '../utils/cloudinaryHelper.js';

// @desc    Get user profile
// @route   GET /api/v1/users/profile
// @access  Private
export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  successResponse(res, 200, 'Profile fetched', { user });
});

// @desc    Update user profile
// @route   PUT /api/v1/users/profile
// @access  Private
export const updateProfile = asyncHandler(async (req, res) => {
  // Fields that should never be updated through this route
    console.log("Phone received:", req.body.phone);
  console.log("Full body:", req.body);
  const restricted = ['password', 'role', 'email', 'resume'];
  restricted.forEach((field) => delete req.body[field]);

  const user = await User.findByIdAndUpdate(req.user.id, req.body, {
    new: true,
    runValidators: true,
  });

  successResponse(res, 200, 'Profile updated successfully', { user });
});

// @desc    Upload profile photo
// @route   PUT /api/v1/users/profile/photo
// @access  Private
export const uploadProfilePhoto = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Please upload an image', 400);

  // Delete old photo if exists
  const currentUser = await User.findById(req.user.id);
  if (currentUser.profilePhoto?.publicId) {
    await deleteFromCloudinary(currentUser.profilePhoto.publicId, 'image');
  }

  const user = await User.findByIdAndUpdate(
    req.user.id,
    {
      profilePhoto: {
        url: req.file.path,
        publicId: req.file.filename,
      },
    },
    { new: true }
  );

  successResponse(res, 200, 'Profile photo uploaded', { user });
});

// @desc    Upload resume
// @route   POST /api/v1/users/resume
// @access  Private (Job Seeker only)
export const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Please upload a resume file', 400);
  console.log(req.file);

  // Delete old resume from Cloudinary
  const currentUser = await User.findById(req.user.id);
  if (currentUser.resume?.publicId) {
    await deleteFromCloudinary(currentUser.resume.publicId, 'raw');
  }

  const user = await User.findByIdAndUpdate(
    req.user.id,
    {
     resume: {
  url: req.file.secure_url || req.file.path,
  publicId: req.file.filename,
  originalName: req.file.originalname,
  uploadedAt: new Date(),
},
    },
    { new: true }
  );

  successResponse(res, 200, 'Resume uploaded successfully', {
    resume: user.resume,
  });
});

// @desc    Delete resume
// @route   DELETE /api/v1/users/resume
// @access  Private (Job Seeker only)
export const deleteResume = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user.resume?.url) throw new AppError('No resume found to delete', 404);

  await deleteFromCloudinary(user.resume.publicId, 'raw');

  await User.findByIdAndUpdate(req.user.id, { $unset: { resume: '' } });

  successResponse(res, 200, 'Resume deleted successfully');
});

// @desc    Get resume (view)
// @route   GET /api/v1/users/resume
// @access  Private
export const getResume = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user.resume?.url) throw new AppError('No resume uploaded yet', 404);
  successResponse(res, 200, 'Resume fetched', { resume: user.resume });
});
