const express = require('express');
const createError = require('http-errors');

const { requireAuth } = require('../middleware/auth');
const Job = require('../models/Job');
const JobApplication = require('../models/JobApplication');

const router = express.Router();

const NEWEST_FIRST = { createdAt: -1 };

router.post('/', requireAuth, async (req, res) => {
  const { jobId } = req.body;
  if (!jobId) throw createError(400, 'Choose a job to apply for');
  const job = await Job.findById(jobId);
  if (!job?.isActive) throw createError(404, 'This job is no longer open');
  if (job.createdBy.equals(req.user.id)) {
    throw createError(403, "You can't apply to your own listing");
  }
  res.status(201).json(await JobApplication.create({ user: req.user.id, job: job._id }));
});

// Withdraws your application for a job.
router.delete('/:jobId', requireAuth, async (req, res) => {
  const { deletedCount } = await JobApplication.deleteOne({
    user: req.user.id,
    job: req.params.jobId,
  });
  if (!deletedCount) throw createError(404, "You haven't applied to this job");
  res.sendStatus(204);
});

router.get('/mine', requireAuth, async (req, res) => {
  const applications = await JobApplication.find({ user: req.user.id })
    .sort(NEWEST_FIRST)
    .populate('job', 'title company location jobType');
  res.json(applications);
});

async function requireOwnJob(jobId, user) {
  const job = await Job.findById(jobId);
  if (!job) throw createError(404, "That job doesn't exist anymore");
  if (!job.createdBy.equals(user.id)) {
    throw createError(403, 'Only the person who posted this job can do that');
  }
}

router.get('/job/:jobId', requireAuth, async (req, res) => {
  await requireOwnJob(req.params.jobId, req.user);
  const applications = await JobApplication.find({ job: req.params.jobId })
    .sort(NEWEST_FIRST)
    .populate('user', 'username email');
  res.json(applications);
});

router.patch('/:id', requireAuth, async (req, res) => {
  const application = await JobApplication.findById(req.params.id);
  if (!application) throw createError(404, 'That application was withdrawn');
  await requireOwnJob(application.job, req.user);
  if (!req.body.status) throw createError(400, 'Choose a status');
  application.status = req.body.status;
  await application.save();
  res.json(await application.populate('user', 'username email'));
});

module.exports = router;
