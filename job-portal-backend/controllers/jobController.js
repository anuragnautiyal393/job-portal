import Job from '../models/Job.js';
import asyncHandler from '../middleware/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { successResponse, paginatedResponse } from '../utils/response.js';
import { buildJobQuery, findJobById, verifyJobOwnership } from '../services/jobService.js';

// @desc    Create a job
// @route   POST /api/v1/jobs
// @access  Private (Recruiter)
export const createJob = asyncHandler(async (req, res) => {
  const job = await Job.create({ ...req.body, recruiter: req.user.id });
  await job.populate('recruiter', 'name email companyName');
  successResponse(res, 201, 'Job created successfully', { job });
});

// @desc    Get all jobs (with search + filters + pagination)
// @route   GET /api/v1/jobs
// @access  Public
export const getAllJobs = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 10);
  const skip = (page - 1) * limit;

  // Sort
  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    salary_high: { 'salary.max': -1 },
    salary_low: { 'salary.min': 1 },
  };
  const sort = sortMap[req.query.sort] || { createdAt: -1 };

  const query = buildJobQuery(req.query);

  const [jobs, total] = await Promise.all([
    Job.find(query)
      .populate('recruiter', 'name companyName profilePhoto')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Job.countDocuments(query),
  ]);

  paginatedResponse(res, 'Jobs fetched successfully', jobs, page, limit, total);
});

// @desc    Get single job
// @route   GET /api/v1/jobs/:id
// @access  Public
export const getJobById = asyncHandler(async (req, res) => {
  const job = await findJobById(req.params.id);
  successResponse(res, 200, 'Job fetched', { job });
});

// @desc    Update a job
// @route   PUT /api/v1/jobs/:id
// @access  Private (Recruiter - own jobs only)
export const updateJob = asyncHandler(async (req, res) => {
  let job = await findJobById(req.params.id);
  verifyJobOwnership(job, req.user.id);

  // Prevent recruiter from being overwritten
  delete req.body.recruiter;

  job = await Job.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('recruiter', 'name email companyName');

  successResponse(res, 200, 'Job updated successfully', { job });
});

// @desc    Delete a job
// @route   DELETE /api/v1/jobs/:id
// @access  Private (Recruiter - own jobs only)
export const deleteJob = asyncHandler(async (req, res) => {
  const job = await findJobById(req.params.id);
  verifyJobOwnership(job, req.user.id);

  await job.deleteOne();
  successResponse(res, 200, 'Job deleted successfully');
});

// @desc    Get recruiter's own jobs
// @route   GET /api/v1/jobs/my-jobs
// @access  Private (Recruiter)
export const getMyJobs = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 10);
  const skip = (page - 1) * limit;

  const query = { recruiter: req.user.id };
  if (req.query.status) query.status = req.query.status;

  const [jobs, total] = await Promise.all([
    Job.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Job.countDocuments(query),
  ]);

  paginatedResponse(res, 'Your jobs fetched', jobs, page, limit, total);
});
