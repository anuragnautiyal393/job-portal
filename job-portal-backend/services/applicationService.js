import Application from '../models/Application.js';
import Job from '../models/Job.js';
import AppError from '../utils/AppError.js';

export const checkAlreadyApplied = async (applicantId, jobId) => {
  const existing = await Application.findOne({ applicant: applicantId, job: jobId });
  if (existing) throw new AppError('You have already applied for this job', 400);
};

export const checkJobOpen = (job) => {
  if (job.status !== 'open') throw new AppError('This job is no longer accepting applications', 400);
  if (job.applicationDeadline && new Date(job.applicationDeadline) < new Date()) {
    throw new AppError('The application deadline for this job has passed', 400);
  }
};

export const incrementApplicationCount = async (jobId) => {
  await Job.findByIdAndUpdate(jobId, { $inc: { applicationsCount: 1 } });
};

export const decrementApplicationCount = async (jobId) => {
  await Job.findByIdAndUpdate(jobId, { $inc: { applicationsCount: -1 } });
};
