const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { createSessionToken, sessionCookieOptions } = require('../middleware/authMiddleware');

function publicUser(user) {
  return {
    id: user.id || String(user._id),
    name: user.name,
    email: user.email,
  };
}

function sendSession(res, user, status = 200) {
  const token = createSessionToken(user.id || user._id);
  return res
    .cookie('interntrack_session', token, sessionCookieOptions())
    .status(status)
    .json({ success: true, data: { user: publicUser(user) } });
}

async function register(req, res) {
  const { name, email, password } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) {
    return res.status(400).json({ success: false, message: 'Enter a name between 1 and 100 characters.' });
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ success: false, message: 'Enter a valid email address.' });
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    return res.status(400).json({ success: false, message: 'Password must be between 8 and 128 characters.' });
  }

  const user = await User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password: await bcrypt.hash(password, 12),
  });
  return sendSession(res, user, 201);
}

async function login(req, res) {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ success: false, message: 'Email or password is incorrect.' });
  }
  return sendSession(res, user);
}

async function me(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(401).json({ success: false, message: 'This account no longer exists.' });
  }
  return res.json({ success: true, data: { user: publicUser(user) } });
}

function logout(req, res) {
  return res
    .clearCookie('interntrack_session', { ...sessionCookieOptions(), maxAge: undefined })
    .json({ success: true, message: 'Signed out.' });
}

module.exports = { login, logout, me, register };
