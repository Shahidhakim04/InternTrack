const jwt = require('jsonwebtoken');

function readCookie(header, cookieName) {
  if (!header) return null;
  const entry = header.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(`${cookieName}=`));

  if (!entry) return null;
  try {
    return decodeURIComponent(entry.slice(cookieName.length + 1));
  } catch {
    return null;
  }
}

function getTokenFromRequest(req) {
  const cookieToken = readCookie(req.headers.cookie, 'interntrack_session');
  if (cookieToken) return cookieToken;

  const authorization = req.headers.authorization || '';
  return authorization.startsWith('Bearer ') ? authorization.slice(7) : null;
}

function createSessionToken(userId) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required to create authentication sessions.');
  }
  return jwt.sign({ sub: String(userId) }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

function requireAuth(req, res, next) {
  const token = getTokenFromRequest(req);
  if (!token) {
    return res.status(401).json({ success: false, message: 'Please sign in to continue.' });
  }
  if (!process.env.JWT_SECRET) {
    return next(new Error('JWT_SECRET is required to verify authentication sessions.'));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.sub };
    return next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Your session is invalid or has expired.' });
  }
}

module.exports = {
  createSessionToken,
  getTokenFromRequest,
  requireAuth,
  sessionCookieOptions,
};
