// Totals for the admin dashboard.
const express = require('express');

const { requireAdmin } = require('../middleware/auth');
const Job = require('../models/Job');
const JobApplication = require('../models/JobApplication');
const ProfileComment = require('../models/ProfileComment');
const SupportTicket = require('../models/SupportTicket');
const User = require('../models/User');

const router = express.Router();

const DAYS = { '7d': 7, '30d': 30, '90d': 90, '365d': 365 };

// Counts everything, what's new since a date, and one number for each extra filter.
async function count(Model, since, filters) {
  const entries = Object.entries({ total: {}, new: since, ...filters });
  const counts = await Promise.all(entries.map(([, filter]) => Model.countDocuments(filter)));
  return Object.fromEntries(entries.map(([name], index) => [name, counts[index]]));
}

router.get('/', requireAdmin, async (req, res) => {
  const days = DAYS[req.query.range ?? '30d'];
  const since = days ? { createdAt: { $gte: new Date(Date.now() - days * 86400000) } } : {};

  const [users, jobs, applications, comments, tickets] = await Promise.all([
    count(User, since, { admin: { isAdmin: true }, disabled: { isDisabled: true } }),
    count(Job, since, { active: { isActive: true } }),
    count(JobApplication, since, {
      pending: { status: 'pending' },
      accepted: { status: 'accepted' },
      rejected: { status: 'rejected' },
    }),
    count(ProfileComment, since, {}),
    count(SupportTicket, since, { open: { resolved: false }, resolved: { resolved: true } }),
  ]);
  res.json({ users, jobs, applications, comments, tickets });
});

module.exports = router;
