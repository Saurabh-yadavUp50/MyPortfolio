import Admin from '../models/Admin.js';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '../utils/token.js';

export async function requireAdmin(req, res, next) {
  try {
    let token = req.cookies?.[AUTH_COOKIE_NAME];

    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.',
      });
    }

    const decoded = verifyAdminToken(token);
    if (!decoded?.sub || decoded.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: admin access required.',
      });
    }

    const admin = await Admin.findById(decoded.sub).select('_id email role');
    if (!admin || admin.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'Session invalid or admin account no longer exists.',
      });
    }

    req.admin = {
      id: admin._id.toString(),
      email: admin.email,
      role: admin.role,
    };

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Session expired. Please log in again.',
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Invalid authentication token.',
    });
  }
}
