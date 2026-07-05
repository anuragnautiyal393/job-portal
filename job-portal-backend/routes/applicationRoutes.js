import express from 'express';
import {
  applyForJob,
  cancelApplication,
  getMyApplications,
  getApplicantsForJob,
  updateApplicationStatus,
} from '../controllers/applicationController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

// Job Seeker routes
router.post('/:jobId/apply', authorize('jobSeeker'), applyForJob);
router.delete('/:id/cancel', authorize('jobSeeker'), cancelApplication);
router.get('/my-applications', authorize('jobSeeker'), getMyApplications);

// Recruiter routes
router.get('/:jobId/applicants', authorize('recruiter'), getApplicantsForJob);
router.put('/:id/status', authorize('recruiter'), updateApplicationStatus);

export default router;
