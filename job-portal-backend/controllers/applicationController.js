import Application from '../models/Application.js';
import asyncHandler from '../middleware/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { successResponse, paginatedResponse } from '../utils/response.js';
import { findJobById } from '../services/jobService.js';
import {
  checkAlreadyApplied,
  checkJobOpen,
  incrementApplicationCount,
  decrementApplicationCount,
} from '../services/applicationService.js';

// @desc    Apply for a job
// @route   POST /api/v1/applications/:jobId/apply
// @access  Private (Job Seeker)
export const applyForJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const { coverLetter } = req.body;

  // Must have a resume on their profile
  if (!req.user.resume?.url) {
    throw new AppError('Please upload a resume to your profile before applying', 400);
  }

  const job = await findJobById(jobId);
  checkJobOpen(job);
  await checkAlreadyApplied(req.user.id, jobId);

  const application = await Application.create({
    applicant: req.user.id,
    job: jobId,
    recruiter: job.recruiter._id,
    resume: req.user.resume,
    coverLetter,
  });

  await incrementApplicationCount(jobId);

  await application.populate([
    { path: 'applicant', select: 'name email profilePhoto' },
    { path: 'job', select: 'title company location' },
  ]);

  successResponse(res, 201, 'Application submitted successfully', { application });
});

// @desc    Cancel / withdraw application
// @route   DELETE /api/v1/applications/:id/cancel
// @access  Private (Job Seeker - own application)
export const cancelApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) throw new AppError('Application not found', 404);

  if (application.applicant.toString() !== req.user.id) {
    throw new AppError('Not authorized to cancel this application', 403);
  }

  if (['hired', 'rejected'].includes(application.status)) {
    throw new AppError(`Cannot cancel an application that has been ${application.status}`, 400);
  }

  await application.deleteOne();
  await decrementApplicationCount(application.job);

  successResponse(res, 200, 'Application cancelled successfully');
});

// @desc    Get all jobs a seeker has applied for
// @route   GET /api/v1/applications/my-applications
// @access  Private (Job Seeker)
export const getMyApplications = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 10);
  const skip = (page - 1) * limit;

  const query = { applicant: req.user.id };
  if (req.query.status) query.status = req.query.status;

  const [applications, total] = await Promise.all([
    Application.find(query)
      .populate('job', 'title company location employmentType status')
      .sort({ appliedAt: -1 })
      .skip(skip)
      .limit(limit),
    Application.countDocuments(query),
  ]);

  paginatedResponse(res, 'Applications fetched', applications, page, limit, total);
});

// @desc    Get all applicants for a specific job (recruiter)
// @route   GET /api/v1/applications/:jobId/applicants
// @access  Private (Recruiter)
export const getApplicantsForJob = asyncHandler(async (req, res) => {
  const job = await findJobById(req.params.jobId);

  if (job.recruiter._id.toString() !== req.user.id) {
    throw new AppError('Not authorized to view these applicants', 403);
  }

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 10);
  const skip = (page - 1) * limit;

  const query = { job: req.params.jobId };
  if (req.query.status) query.status = req.query.status;

  const [applications, total] = await Promise.all([
    Application.find(query)
      .populate('applicant', 'name email phone profilePhoto skills location')
      .sort({ appliedAt: -1 })
      .skip(skip)
      .limit(limit),
    Application.countDocuments(query),
  ]);

  paginatedResponse(res, 'Applicants fetched', applications, page, limit, total);
});

// @desc    Update application status (recruiter)
// @route   PUT /api/v1/applications/:id/status
// @access  Private (Recruiter)
export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status, notes } = req.body;

  const validStatuses = ['pending', 'reviewed', 'shortlisted', 'rejected', 'hired'];
  if (!validStatuses.includes(status)) {
    throw new AppError(`Status must be one of: ${validStatuses.join(', ')}`, 400);
  }

  const application = await Application.findById(req.params.id);
  if (!application) throw new AppError('Application not found', 404);

  if (application.recruiter.toString() !== req.user.id) {
    throw new AppError('Not authorized to update this application', 403);
  }

  application.status = status;
  if (notes) application.notes = notes;
  await application.save();

  await application.populate([
    { path: 'applicant', select: 'name email profilePhoto' },
    { path: 'job', select: 'title company' },
  ]);

  successResponse(res, 200, 'Application status updated', { application });
});
