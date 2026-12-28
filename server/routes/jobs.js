const express = require('express');
const createError = require('http-errors');

const { requireAdmin, requireAuth } = require('../middleware/auth');
const Job = require('../models/Job');
const JobApplication = require('../models/JobApplication');
const escapeRegex = require('../utils/escapeRegex');
const pick = require('../utils/pick');

const router = express.Router();

// The only fields people can fill in. The owner and the date aren't on the list.
const EDITABLE = [
  'title',
  'company',
  'jobType',
  'industry',
  'salary',
  'location',
  'description',
  'isActive',
];

const SORTS = {
  'date-desc': { createdAt: -1 },
  'date-asc': { createdAt: 1 },
  'title-asc': { title: 1 },
  'title-desc': { title: -1 },
  'industry-asc': { industry: 1 },
  'industry-desc': { industry: -1 },
};
const NEWEST_FIRST = SORTS['date-desc'];

// Cards show who posted the job and how people rate them.
const POSTER = { path: 'createdBy', select: 'username rating' };

async function findJob(id) {
  const job = await Job.findById(id);
  if (!job) throw createError(404, "That job doesn't exist anymore");
  return job;
}

// The job board. Every filter is optional.
router.get('/', async (req, res) => {
  const { q, jobType, industry, minSalary, sort } = req.query;
  const filter = { isActive: true };
  if (q) {
    const text = new RegExp(escapeRegex(String(q)), 'i');
    filter.$or = [{ title: text }, { company: text }, { description: text }];
  }
  if (jobType) filter.jobType = String(jobType);
  if (industry) filter.industry = String(industry);
  if (Number(minSalary) > 0) filter.salary = { $gte: Number(minSalary) };

  const jobs = await Job.find(filter)
    .collation({ locale: 'en' }) // sorts titles without looking at capitals
    .sort(SORTS[sort] ?? NEWEST_FIRST)
    .populate(POSTER);
  res.json(jobs);
});

router.get('/mine', requireAuth, async (req, res) => {
  res.json(await Job.find({ createdBy: req.user.id }).sort(NEWEST_FIRST).populate(POSTER));
});

router.get('/all', requireAdmin, async (req, res) => {
  res.json(await Job.find().sort(NEWEST_FIRST).populate(POSTER));
});

router.post('/', requireAuth, async (req, res) => {
  const job = await Job.create({ ...pick(req.body, EDITABLE), createdBy: req.user.id });
  res.status(201).json(await job.populate(POSTER));
});

router.patch('/:id', requireAuth, async (req, res) => {
  const job = await findJob(req.params.id);
  if (!job.createdBy.equals(req.user.id) && !req.user.isAdmin) {
    throw createError(403, 'You can only edit your own listings');
  }
  job.set(pick(req.body, EDITABLE));
  await job.save();
  res.json(await job.populate(POSTER));
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const job = await findJob(req.params.id);
  await job.deleteOne();
  await JobApplication.deleteMany({ job: job._id });
  res.sendStatus(204);
});

module.exports = router;
