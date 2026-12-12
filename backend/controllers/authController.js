import bcrypt from 'bcryptjs';
import validator from 'validator';
import Admin from '../models/Admin.js';
import { AUTH_COOKIE_NAME, getCookieOptions, signAdminToken } from '../utils/token.js';

export async function loginAdmin(req, res) {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!validator.isEmail(email) || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email and password.',
    });
  }

  const admin = await Admin.findOne({ email }).select('+passwordHash');
  if (!admin) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.',
    });
  }

  const isMatch = await bcrypt.compare(password, admin.passwordHash);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.',
    });
  }

  const token = signAdminToken(admin);
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());

  return res.json({
    success: true,
    token,
    admin: {
      id: admin._id.toString(),
      email: admin.email,
      role: admin.role,
    },
  });
}

export async function logoutAdmin(_req, res) {
  const options = getCookieOptions();
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: options.httpOnly,
    secure: options.secure,
    sameSite: options.sameSite,
    path: options.path,
  });

  return res.json({
    success: true,
    message: 'Logged out successfully.',
  });
}

export async function getMe(req, res) {
  return res.json({
    success: true,
    admin: req.admin,
  });
}
