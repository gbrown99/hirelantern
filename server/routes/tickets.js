const express = require('express');
const createError = require('http-errors');

const { requireAdmin, requireAuth } = require('../middleware/auth');
const SupportTicket = require('../models/SupportTicket');
const pick = require('../utils/pick');

const router = express.Router();

const SENDER = { path: 'createdBy', select: 'username' };

router.post('/', requireAuth, async (req, res) => {
  const ticket = await SupportTicket.create({
    ...pick(req.body, ['title', 'description']),
    createdBy: req.user.id,
  });
  res.status(201).json(ticket);
});

router.get('/', requireAdmin, async (req, res) => {
  res.json(await SupportTicket.find().sort({ createdAt: -1 }).populate(SENDER));
});

router.patch('/:id', requireAdmin, async (req, res) => {
  const ticket = await SupportTicket.findById(req.params.id);
  if (!ticket) throw createError(404, 'That ticket is already gone');
  ticket.set(pick(req.body, ['resolved']));
  await ticket.save();
  res.json(await ticket.populate(SENDER));
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const { deletedCount } = await SupportTicket.deleteOne({ _id: req.params.id });
  if (!deletedCount) throw createError(404, 'That ticket is already gone');
  res.sendStatus(204);
});

module.exports = router;
