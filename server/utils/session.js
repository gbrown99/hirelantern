const jwt = require('jsonwebtoken');

const COOKIE = 'session_token';

function startSession(res, user) {
  const inProduction = process.env.NODE_ENV === 'production';
  const token = jwt.sign(
    { userId: user.id, version: user.sessionVersion },
    process.env.JWT_SECRET,
    { expiresIn: '24h' },
  );
  res.cookie(COOKIE, token, {
    httpOnly: true,
    secure: inProduction,
    sameSite: inProduction ? 'strict' : 'lax',
  });
}

function endSession(res) {
  res.clearCookie(COOKIE);
}

// Returns what's in the visitor's token, or null if it's missing, forged or expired.
function readSession(req) {
  try {
    return jwt.verify(req.cookies[COOKIE], process.env.JWT_SECRET);
  } catch {
    return null;
  }
}

module.exports = { startSession, endSession, readSession };
