// Signing up, signing in, and changing your own account.
const express = require('express');
const createError = require('http-errors');

const { requireAuth } = require('../middleware/auth');
const { blockSignup, lockDemoAccount } = require('../middleware/demoMode');
const { loginLimiter } = require('../middleware/rateLimits');
const { photoUpload } = require('../middleware/uploads');
const User = require('../models/User');
const { checkPassword, hashPassword } = require('../utils/passwords');
const { endSession, startSession } = require('../utils/session');

const router = express.Router();

// loginLimiter, blockSignup and lockDemoAccount belong on the routes, not in app.js.
// There, an extra slash in the address (/api/accounts//login) got past them.

const readPhoto = (file) => ({ data: file.buffer, contentType: file.mimetype });

// The same answer whether the name or the password is wrong, so nobody can use this to
// find out who has an account.
router.post('/login', loginLimiter, async (req, res) => {
  const { username, password } = req.body;
  if (typeof username !== 'string' || typeof password !== 'string') {
    throw createError(400, 'Enter your username and password');
  }

  const user = await User.findByUsername(username).select('+password');
  const isMatch = await checkPassword(password, user);
  if (!user || !isMatch) throw createError(401, 'That username or password is wrong');
  if (user.isDisabled) throw createError(403, 'Your account has been disabled');

  startSession(res, user);
  res.json(user.toPublic());
});

router.post('/logout', (req, res) => {
  endSession(res);
  res.sendStatus(204);
});

router.post('/', blockSignup, photoUpload, async (req, res) => {
  const { username, email, password } = req.body;
  const user = new User({ username, email, password: await hashPassword(password) });
  if (req.file) user.profilePhoto = readPhoto(req.file);
  await user.save();

  startSession(res, user);
  res.status(201).json(user.toPublic());
});

// Changing anything here needs the current password.
router.put('/me', requireAuth, lockDemoAccount, photoUpload, async (req, res) => {
  const { username, email, currentPassword, newPassword } = req.body;
  if (typeof currentPassword !== 'string' || !currentPassword) {
    throw createError(400, 'Enter your current password to save changes');
  }
  const user = await User.findById(req.user.id).select('+password');
  if (!(await checkPassword(currentPassword, user))) {
    throw createError(401, 'Your current password is wrong');
  }

  if (username) user.username = username;
  if (email) user.email = email;
  if (req.file) user.profilePhoto = readPhoto(req.file);
  if (newPassword) {
    user.password = await hashPassword(newPassword);
    user.sessionVersion += 1;
  }
  await user.save();

  startSession(res, user);
  res.json(user.toPublic());
});

router.put('/me/resume', requireAuth, async (req, res) => {
  const { resumeText } = req.body;
  if (typeof resumeText !== 'string') throw createError(400, 'The resume has to be text');
  const user = await User.findById(req.user.id);
  user.resumeText = resumeText;
  await user.save();
  res.json({ resumeText: user.resumeText });
});

module.exports = router;
