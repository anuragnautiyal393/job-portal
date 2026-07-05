import asyncHandler from '../middleware/asyncHandler.js';
import { registerUser, loginUser } from '../services/authService.js';
import { sendTokenResponse } from '../utils/generateToken.js';
import { successResponse } from '../utils/response.js';

// @desc    Register user
// @route   POST /api/v1/auth/register
// @access  Public
export const register = asyncHandler(async (req, res) => {
  const user = await registerUser(req.body);
  sendTokenResponse(user, 201, res, 'Registration successful');
});

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await loginUser({ email, password });
  sendTokenResponse(user, 200, res, 'Login successful');
});

// @desc    Logout user (clear cookie)
// @route   POST /api/v1/auth/logout
// @access  Private
export const logout = asyncHandler(async (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0),
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  });
  successResponse(res, 200, 'Logged out successfully');
});

// @desc    Get current logged-in user
// @route   GET /api/v1/auth/me
// @access  Private
export const getMe = asyncHandler(async (req, res) => {
  successResponse(res, 200, 'Current user fetched', { user: req.user });
});
