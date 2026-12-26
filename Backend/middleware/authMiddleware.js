const User = require('../models/User');
const { verifyToken } = require('../utils/authHelpers');

/**
 * Extract Bearer token from the Authorization header if present.
 */
const extractBearerToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
};

/**
 * Verify JWT token and attach the authenticated user to req.user.
 */
const protect = async (req, res, next) => {
  try {
    const token = extractBearerToken(req);

    if (!token) {
      return res.status(401).json({ message: 'Not authorized, no token provided' });
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (tokenError) {
      if (tokenError.message.includes('JWT_SECRET')) {
        return next(tokenError);
      }
      return res.status(401).json({ message: `Not authorized: ${tokenError.message}` });
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Attach req.user when a valid Bearer token is provided; allow guests otherwise.
 */
const optionalAuth = async (req, _res, next) => {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      req.user = null;
      return next();
    }

    try {
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.id).select('-password');
      req.user = user || null;
    } catch {
      req.user = null;
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Restrict access to users with the 'admin' role. Must run after protect.
 */
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
};

module.exports = {
  protect,
  optionalAuth,
  adminOnly,
  admin: adminOnly,
};
