// Looking after other people's accounts. Admins only.
const express = require('express');
const createError = require('http-errors');

const { requireAdmin } = require('../middleware/auth');
const Job = require('../models/Job');
const JobApplication = require('../models/JobApplication');
const ProfileComment = require('../models/ProfileComment');
const SupportTicket = require('../models/SupportTicket');
const User = require('../models/User');
const pick = require('../utils/pick');

const router = express.Router();
router.use(requireAdmin);

const LISTED = 'username email rating isAdmin isDisabled createdAt';

// Finds the account to change. It can't be your own, so there's always an admin left.
async function findOtherUser(req) {
  if (req.params.id === req.user.id) {
    throw createError(400, "You can't change your own account here");
  }
  const user = await User.findById(req.params.id).select(LISTED);
  if (!user) throw createError(404, "That account doesn't exist anymore");
  return user;
}

router.get('/', async (req, res) => {
  res.json(await User.find().select(LISTED).sort({ createdAt: -1 }));
});

router.patch('/:id', async (req, res) => {
  const user = await findOtherUser(req);
  user.set(pick(req.body, ['isAdmin', 'isDisabled']));
  await user.save();
  res.json(user);
});

// Deletes an account and everything that belongs to it.
router.delete('/:id', async (req, res) => {
  const user = await findOtherUser(req);
  const jobs = await Job.find({ createdBy: user._id }).distinct('_id');
  const reviewed = await ProfileComment.find({ author: user._id }).distinct('profile');

  await JobApplication.deleteMany({ $or: [{ user: user._id }, { job: { $in: jobs } }] });
  await Job.deleteMany({ createdBy: user._id });
  await ProfileComment.deleteMany({ $or: [{ author: user._id }, { profile: user._id }] });
  await SupportTicket.deleteMany({ createdBy: user._id });
  await user.deleteOne();
  await Promise.all(reviewed.map((profileId) => ProfileComment.updateRating(profileId)));
  res.sendStatus(204);
});

module.exports = router;
