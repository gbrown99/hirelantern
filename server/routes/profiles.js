// What everyone can see about a person: their profile, photo and comments.
const express = require('express');
const createError = require('http-errors');

const { requireAuth } = require('../middleware/auth');
const ProfileComment = require('../models/ProfileComment');
const User = require('../models/User');
const defaultAvatar = require('../utils/avatar');

const router = express.Router();

const AUTHOR = { path: 'author', select: 'username' };

async function findProfile(username) {
  const user = await User.findByUsername(username);
  if (!user) throw createError(404, "That person doesn't have an account");
  return user;
}

router.get('/:username', async (req, res) => {
  const { username, createdAt, resumeText, rating } = await findProfile(req.params.username);
  res.json({ username, createdAt, resumeText, rating });
});

router.get('/:username/photo', async (req, res) => {
  const user = await findProfile(req.params.username);
  const photo = user.profilePhoto?.data ? user.profilePhoto : defaultAvatar(user.username);
  res.type(photo.contentType).send(photo.data);
});

router.get('/:username/comments', async (req, res) => {
  const profile = await findProfile(req.params.username);
  const comments = await ProfileComment.find({ profile: profile._id })
    .sort({ createdAt: -1 })
    .populate(AUTHOR);
  res.json(comments);
});

router.post('/:username/comments', requireAuth, async (req, res) => {
  const profile = await findProfile(req.params.username);
  if (profile.id === req.user.id) {
    throw createError(403, "You can't comment on your own profile");
  }

  const { text, rating } = req.body;
  const comment = await ProfileComment.create({
    profile: profile._id,
    author: req.user.id,
    text,
    rating,
  });
  await ProfileComment.updateRating(profile._id);
  res.status(201).json(await comment.populate(AUTHOR));
});

router.delete('/:username/comments/:commentId', requireAuth, async (req, res) => {
  const comment = await ProfileComment.findById(req.params.commentId);
  if (!comment) throw createError(404, 'That comment is already gone');
  if (!comment.author.equals(req.user.id) && !req.user.isAdmin) {
    throw createError(403, 'You can only delete your own comments');
  }
  await comment.deleteOne();
  await ProfileComment.updateRating(comment.profile);
  res.sendStatus(204);
});

module.exports = router;
