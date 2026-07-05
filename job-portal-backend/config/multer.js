import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import { cloudinary } from './cloudinary.js';

// ─── Resume Storage (Cloudinary) ──────────────────────────────
const resumeStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'job-portal/resumes',
    allowed_formats: ['pdf', 'doc', 'docx'],
    resource_type: 'raw', // required for non-image files
    // Preserve original filename with timestamp for uniqueness
    public_id: (req, file) => {
      const name = file.originalname.replace(/\.[^/.]+$/, '').replace(/\s+/g, '-');
      return `resume_${req.user.id}_${name}_${Date.now()}`;
    },
  },
});

// ─── Profile Photo Storage (Cloudinary) ───────────────────────
const photoStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'job-portal/profile-photos',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    resource_type: 'image',
    transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }],
    public_id: (req, file) => `photo_${req.user.id}_${Date.now()}`,
  },
});

// ─── File type validator ───────────────────────────────────────
const resumeFileFilter = (req, file, cb) => {
  const allowed = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF, DOC, and DOCX files are allowed'), false);
  }
};

const photoFileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

// ─── Multer instances ──────────────────────────────────────────
export const uploadResume = multer({
  storage: resumeStorage,
  fileFilter: resumeFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

export const uploadPhoto = multer({
  storage: photoStorage,
  fileFilter: photoFileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
});
