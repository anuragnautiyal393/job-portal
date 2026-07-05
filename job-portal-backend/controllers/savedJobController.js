import SavedJob from '../models/SavedJob.js';
import asyncHandler from '../middleware/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { successResponse, paginatedResponse } from '../utils/response.js';
import { findJobById } from '../services/jobService.js';

// @desc    Save a job
// @route   POST /api/v1/saved-jobs/:jobId
// @access  Private (Job Seeker)
export const saveJob = asyncHandler(async (req, res) => {
  await findJobById(req.params.jobId); // ensure job exists

  const alreadySaved = await SavedJob.findOne({
    user: req.user.id,
    job: req.params.jobId,
  });
  if (alreadySaved) throw new AppError('Job already saved', 400);

  const savedJob = await SavedJob.create({
    user: req.user.id,
    job: req.params.jobId,
  });

  await savedJob.populate('job', 'title company location employmentType status');

  successResponse(res, 201, 'Job saved successfully', { savedJob });
});

// @desc    Remove a saved job
// @route   DELETE /api/v1/saved-jobs/:jobId
// @access  Private (Job Seeker)
export const removeSavedJob = asyncHandler(async (req, res) => {
  const savedJob = await SavedJob.findOneAndDelete({
    user: req.user.id,
    job: req.params.jobId,
  });

  if (!savedJob) throw new AppError('Saved job not found', 404);

  successResponse(res, 200, 'Job removed from saved list');
});

// @desc    Get all saved jobs for current user
// @route   GET /api/v1/saved-jobs
// @access  Private (Job Seeker)
export const getSavedJobs = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 10);
  const skip = (page - 1) * limit;

  const [savedJobs, total] = await Promise.all([
    SavedJob.find({ user: req.user.id })
      .populate({
        path: 'job',
        select: 'title company location employmentType salary status applicationDeadline',
        populate: { path: 'recruiter', select: 'name companyName profilePhoto' },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    SavedJob.countDocuments({ user: req.user.id }),
  ]);

  // Filter out null jobs (in case a job was deleted)
  const validSavedJobs = savedJobs.filter((s) => s.job !== null);

  paginatedResponse(res, 'Saved jobs fetched', validSavedJobs, page, limit, total);
});
