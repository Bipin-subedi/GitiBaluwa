const jwt = require('jsonwebtoken');
const db = require('../config/db');

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'gitibaluwa_secret_jwt_key_2026_construction');

    // Fetch fresh user record
    const userRes = await db.query(
      'SELECT id, name, email, phone, role, is_active FROM users WHERE id = $1',
      [decoded.id]
    );

    if (userRes.rowCount === 0) {
      return res.status(401).json({ message: 'User belonging to this token no longer exists.' });
    }

    const user = userRes.rows[0];
    if (!user.is_active) {
      return res.status(403).json({ message: 'User account is deactivated. Contact support.' });
    }

    // If vendor, attach vendor profile info
    if (user.role === 'vendor') {
      const vRes = await db.query('SELECT * FROM vendor_profiles WHERE user_id = $1', [user.id]);
      user.vendorProfile = vRes.rows[0] || null;
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Session token has expired. Please sign in again.' });
    }
    return res.status(401).json({ message: 'Invalid authentication token.' });
  }
};

/**
 * Role-based access control guard
 * e.g. requireRole('admin', 'superadmin')
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: `Access denied. Requires one of roles: [${roles.join(', ')}]. Current role: ${req.user.role}` 
      });
    }

    next();
  };
};

module.exports = {
  verifyToken,
  requireRole
};
