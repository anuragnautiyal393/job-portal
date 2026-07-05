import { body } from 'express-validator';

export const updateProfileValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Name cannot exceed 100 characters'),

  body('phone')
    .optional()
    .trim()
    .isMobilePhone().withMessage('Please enter a valid phone number'),

  body('bio')
    .optional()
    .isLength({ max: 500 }).withMessage('Bio cannot exceed 500 characters'),

  body('skills')
    .optional()
    .isArray().withMessage('Skills must be an array'),

  body('skills.*')
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage('Each skill cannot exceed 50 characters'),
];
