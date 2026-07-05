import User from '../models/User.js';
import AppError from '../utils/AppError.js';

export const registerUser = async ({ name, email, password, role, companyName, location }) => {
  const exists = await User.findOne({ email });
  if (exists) throw new AppError('An account with this email already exists', 400);

  const userData = { name, email, password, role: role || 'jobSeeker', location };
  if (role === 'recruiter' && companyName) userData.companyName = companyName;

  const user = await User.create(userData);
  return user;
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user) throw new AppError('Invalid email or password', 401);

  const isMatch = await user.matchPassword(password);
  if (!isMatch) throw new AppError('Invalid email or password', 401);

  return user;
};
