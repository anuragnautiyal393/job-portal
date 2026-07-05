import jwt from 'jsonwebtoken';

/**
 * Generate JWT and set it as an HttpOnly cookie
 */
export const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

export const sendTokenResponse = (user, statusCode, res, message) => {
  const token = generateToken(user._id);

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: Number(process.env.JWT_COOKIE_EXPIRE || 7) * 24 * 60 * 60 * 1000,
  };

  return res
    .status(statusCode)
    .cookie('token', token, cookieOptions)
    .json({
      success: true,
      message,
      token, // also send in body for frontend flexibility
      data: { user },
    });
};
