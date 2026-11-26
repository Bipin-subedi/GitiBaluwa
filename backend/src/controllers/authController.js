const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, role: user.role, email: user.email },
    process.env.JWT_SECRET || 'gitibaluwa_secret_jwt_key_2026_construction',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password, role = 'customer', phone, business_name, business_address } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const validRoles = ['customer', 'vendor'];
    const assignedRole = validRoles.includes(role) ? role : 'customer';

    const normalizedEmail = email.toLowerCase().trim();

    // Check email uniqueness
    const existing = await db.query('SELECT id FROM users WHERE LOWER(email) = $1', [normalizedEmail]);
    if (existing.rowCount > 0) {
      return res.status(409).json({ message: 'An account with this email address already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const userRes = await db.query(
      `INSERT INTO users (name, email, password_hash, phone, role, is_active, is_verified) 
       VALUES ($1, $2, $3, $4, $5, 1, 1)`,
      [name.trim(), normalizedEmail, passwordHash, phone ? phone.trim() : null, assignedRole]
    );

    const userId = Number(userRes.lastInsertRowid || userRes.rows[0]?.id);

    let vendorProfile = null;
    if (assignedRole === 'vendor') {
      const cleanBusinessName = (business_name && business_name.trim()) || `${name.trim()}'s Quarry Yard`;
      const cleanAddress = (business_address && business_address.trim()) || 'Pokhara Valley';
      const vRes = await db.query(
        `INSERT INTO vendor_profiles (user_id, business_name, business_address, phone, is_approved)
         VALUES ($1, $2, $3, $4, 1)`,
        [
          userId,
          cleanBusinessName,
          cleanAddress,
          phone ? phone.trim() : null
        ]
      );
      vendorProfile = {
        id: Number(vRes.lastInsertRowid || vRes.rows[0]?.id),
        user_id: userId,
        business_name: cleanBusinessName,
        business_address: cleanAddress,
        phone: phone ? phone.trim() : null,
        is_approved: 1
      };
    }

    const user = {
      id: userId,
      name: name.trim(),
      email: normalizedEmail,
      phone: phone ? phone.trim() : null,
      role: assignedRole,
      is_active: 1,
      vendorProfile
    };

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      token,
      user
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const userRes = await db.query(
      'SELECT id, name, email, password_hash, phone, role, is_active FROM users WHERE email = $1',
      [email.toLowerCase().trim()]
    );

    if (userRes.rowCount === 0) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const user = userRes.rows[0];

    if (!user.is_active) {
      return res.status(403).json({ message: 'Your account has been deactivated. Please contact support.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    let vendorProfile = null;
    if (user.role === 'vendor') {
      const vRes = await db.query('SELECT * FROM vendor_profiles WHERE user_id = $1', [user.id]);
      vendorProfile = vRes.rows[0] || null;
    }

    delete user.password_hash;
    user.vendorProfile = vendorProfile;

    const token = generateToken(user);

    res.json({
      success: true,
      token,
      user
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
const getMe = async (req, res, next) => {
  try {
    res.json(req.user);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  register,
  login,
  getMe
};
