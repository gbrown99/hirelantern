const createError = require('http-errors');
const { isValidObjectId } = require('mongoose');

const User = require('../models/User');
const { readSession } = require('../utils/session');

// The token only says who signed in. Whether they're still allowed in, and whether
// they're an admin, is read from the database on every request. That way disabling
// or demoting someone works right away instead of when their token runs out.
async function findSignedInUser(req) {
  const session = readSession(req);
  if (!session || !isValidObjectId(session.userId)) return null;
  const user = await User.findById(session.userId).select(
    'username isAdmin isDisabled sessionVersion',
  );
  return user?.sessionVersion === session.version ? user : null;
}

async function requireAuth(req, res, next) {
  const user = await findSignedInUser(req);
  if (!user) throw createError(401, 'Sign in first');
  if (user.isDisabled) throw createError(403, 'Your account has been disabled');
  req.user = user.toPublic();
  next();
}

function checkAdmin(req, res, next) {
  if (!req.user.isAdmin) throw createError(403, 'Admin access required');
  next();
}

const requireAdmin = [requireAuth, checkAdmin];

module.exports = { findSignedInUser, requireAuth, requireAdmin };
