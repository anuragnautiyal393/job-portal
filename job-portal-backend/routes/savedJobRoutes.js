import express from 'express';
import {
  saveJob,
  removeSavedJob,
  getSavedJobs,
} from '../controllers/savedJobController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorize('jobSeeker'));

router.get('/', getSavedJobs);
router.post('/:jobId', saveJob);
router.delete('/:jobId', removeSavedJob);

export default router;
