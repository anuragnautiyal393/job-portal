import { body } from 'express-validator';

export const createJobValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Job title is required')
    .isLength({ max: 150 }).withMessage('title cannot exceed 150 characters'),

  body('company')
    .trim()
    .notEmpty().withMessage('Company name is required'),

  body('location')
    .trim()
    .notEmpty().withMessage('Location is required'),

  body('employmentType')
    .notEmpty().withMessage('Employment type is required')
    .isIn(['full-time', 'part-time', 'contract', 'internship', 'remote', 'freelance'])
    .withMessage('Invalid employment type'),

  body('description')
    .trim()
    .notEmpty().withMessage('Job description is required'),

  body('salary.min')
    .optional()
    .isNumeric().withMessage('Minimum salary must be a number'),

  body('salary.max')
    .optional()
    .isNumeric().withMessage('Maximum salary must be a number'),

  body('applicationDeadline')
    .optional()
    .isISO8601().withMessage('Invalid date format for application deadline')
    .custom((value) => {
      if (new Date(value) < new Date()) {
        throw new Error('Application deadline cannot be in the past');
      }
      return true;
    }),
];

export const updateJobValidator = [
  body('title')
    .optional()
    .trim()
    .isLength({ max: 150 }).withMessage('title cannot exceed 150 characters'),

  body('employmentType')
    .optional()
    .isIn(['full-time', 'part-time', 'contract', 'internship', 'remote', 'freelance'])
    .withMessage('Invalid employment type'),

  body('status')
    .optional()
    .isIn(['open', 'closed', 'draft']).withMessage('Invalid status'),
];
