import express from 'express';
import {
  createJob,
  getAllJobs,
  getJobById,
  updateJob,
  deleteJob,
  getMyJobs,
} from '../controllers/jobController.js';
import { protect, authorize } from '../middleware/auth.js';
import { createJobValidator, updateJobValidator } from '../validators/jobValidator.js';
import validate from '../middleware/validate.js';

const router = express.Router();

// Public routes
router.get('/', getAllJobs);

router.use(protect);

router.get('/recruiter/my-jobs', authorize('recruiter'), getMyJobs);

router.post('/', authorize('recruiter'), createJobValidator, validate, createJob);

router.get('/:id', getJobById);

router.put('/:id', authorize('recruiter'), updateJobValidator, validate, updateJob);

router.delete('/:id', authorize('recruiter'), deleteJob);

export default router;
