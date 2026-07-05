import Job from '../models/Job.js';
import AppError from '../utils/AppError.js';

/**
 * Build a MongoDB query object from request query params
 */
export const buildJobQuery = (queryParams) => {
  const { keyword, location, employmentType, minSalary, maxSalary, minExp, status } = queryParams;
  const query = {};

  // Full-text search
  if (keyword) {
    query.$text = { $search: keyword };
  }

  // Location (case-insensitive partial match)
  if (location) {
    query.location = { $regex: location, $options: 'i' };
  }

  // Employment type
  if (employmentType) {
    query.employmentType = employmentType;
  }

  // Salary range
  if (minSalary) query['salary.min'] = { $gte: Number(minSalary) };
  if (maxSalary) query['salary.max'] = { $lte: Number(maxSalary) };

  // Experience
  if (minExp !== undefined) query['experience.min'] = { $lte: Number(minExp) };

  // Status (default to open for public)
  query.status = status || 'open';

  return query;
};

export const findJobById = async (id) => {
  const job = await Job.findById(id).populate('recruiter', 'name email companyName profilePhoto');
  if (!job) throw new AppError('Job not found', 404);
  return job;
};

export const verifyJobOwnership = (job, userId) => {
  if (job.recruiter._id.toString() !== userId.toString()) {
    throw new AppError('Not authorized to modify this job', 403);
  }
};
