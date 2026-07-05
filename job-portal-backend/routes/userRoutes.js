import express from 'express';
import {
  getProfile,
  updateProfile,
  uploadProfilePhoto,
  uploadResume,
  deleteResume,
  getResume,
} from '../controllers/userController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadResume as resumeUpload, uploadPhoto } from '../config/multer.js';
import { updateProfileValidator } from '../validators/userValidator.js';
import validate from '../middleware/validate.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', updateProfileValidator, validate, updateProfile);
router.put('/profile/photo', uploadPhoto.single('photo'), uploadProfilePhoto);

// Resume routes — job seekers only
router.get('/resume', getResume);
router.post('/resume', authorize('jobSeeker'), resumeUpload.single('resume'), uploadResume);
router.delete('/resume', authorize('jobSeeker'), deleteResume);

export default router;
