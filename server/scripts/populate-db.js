// Replaces everything in the database with sample data. Run it with `npm run populate:db`.
const crypto = require('crypto');
const mongoose = require('mongoose');

const { DEMO_ACCOUNT } = require('../middleware/demoMode');
const Job = require('../models/Job');
const JobApplication = require('../models/JobApplication');
const ProfileComment = require('../models/ProfileComment');
const SupportTicket = require('../models/SupportTicket');
const User = require('../models/User');
const { hashPassword } = require('../utils/passwords');
const { FIRST_NAMES, LAST_NAMES, RESUMES, JOBS, COMMENTS, TICKETS } = require('./sample-data');

const DAY = 24 * 60 * 60 * 1000;
const DEMO_LISTINGS = 3;
const DEMO_APPLICATIONS = 4;

// Random numbers that come out the same every time, so the demo looks the same after
// each reset. (This is the mulberry32 generator.)
function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

function createSampleData({ hashes, now = Date.now(), seed = 11 }) {
  const random = createRandom(seed);
  const pickOne = (list) => list[Math.floor(random() * list.length)];
  const shuffle = (list) =>
    list
      .map((item) => [random(), item])
      .sort(([a], [b]) => a - b)
      .map(([, item]) => item);
  const daysAgo = (most) => new Date(now - Math.floor(random() * most * DAY));
  const withId = (fields) => ({ _id: new mongoose.Types.ObjectId(), ...fields });

  const lastNames = shuffle(LAST_NAMES);
  const people = FIRST_NAMES.map((firstName, index) => {
    const lastName = lastNames[index].toLowerCase();
    const username = `${firstName.toLowerCase()}.${lastName}`;
    return withId({
      username,
      email: `${username}@example.com`,
      password: hashes.nobody,
      resumeText: index % 2 === 0 ? pickOne(RESUMES) : '',
      createdAt: daysAgo(300),
    });
  });
  const demo = withId({
    username: DEMO_ACCOUNT.username,
    email: 'demo@example.com',
    password: hashes.demo,
    resumeText: RESUMES[1],
    createdAt: daysAgo(300),
  });
  const admin = withId({
    username: 'adminuser',
    email: 'admin@example.com',
    password: hashes.admin,
    isAdmin: true,
    createdAt: new Date(now - 365 * DAY),
  });

  // People at the same company post together, and the demo account gets the first few.
  const posters = new Map();
  const jobs = JOBS.map((job, index) => {
    if (!posters.has(job.company)) posters.set(job.company, people[posters.size]);
    return withId({
      ...job,
      createdBy: index < DEMO_LISTINGS ? demo._id : posters.get(job.company)._id,
      isActive: index < DEMO_LISTINGS || random() > 0.08,
      createdAt: daysAgo(45),
    });
  });

  const openJobs = jobs.filter((job) => job.isActive);
  const applications = [demo, ...people].flatMap((user, position) => {
    const others = shuffle(openJobs.filter((job) => !job.createdBy.equals(user._id)));
    const amount = user === demo ? DEMO_APPLICATIONS : 1 + Math.floor(random() * 4);
    // Every third person tries one of the demo account's listings first.
    const first = user !== demo && position % 3 === 0 ? [jobs[(position / 3) % DEMO_LISTINGS]] : [];
    return [...new Set([...first, ...others])].slice(0, amount).map((job, index) => ({
      user: user._id,
      job: job._id,
      status: index === 0 ? 'pending' : pickOne(['pending', 'accepted', 'rejected']),
      createdAt: new Date(job.createdAt.getTime() + random() * (now - job.createdAt.getTime())),
    }));
  });

  const comments = [demo, ...people].flatMap((profile) => {
    const authors = shuffle(people.filter((person) => person !== profile));
    return authors.slice(0, 1 + Math.floor(random() * 4)).map((author) => {
      const [rating, text] = pickOne(COMMENTS);
      return { profile: profile._id, author: author._id, rating, text, createdAt: daysAgo(200) };
    });
  });

  const tickets = TICKETS.map(([title, description]) => ({
    title,
    description,
    createdBy: pickOne(people)._id,
    resolved: random() < 0.4,
    createdAt: daysAgo(30),
  }));

  return { users: [admin, demo, ...people], jobs, applications, comments, tickets };
}

async function populate() {
  const adminPassword =
    process.env.ADMIN_PASSWORD || `Admin-${crypto.randomBytes(9).toString('base64url')}`;
  const data = createSampleData({
    hashes: {
      admin: await hashPassword(adminPassword),
      demo: await hashPassword(DEMO_ACCOUNT.password),
      // Nobody signs in as the other people, so their password is thrown away.
      nobody: await hashPassword(`A-${crypto.randomBytes(24).toString('hex')}`),
    },
  });

  await Promise.all(Object.values(mongoose.models).map((model) => model.deleteMany({})));
  await User.insertMany(data.users);
  await Job.insertMany(data.jobs);
  await JobApplication.insertMany(data.applications);
  await ProfileComment.insertMany(data.comments);
  await SupportTicket.insertMany(data.tickets);
  await Promise.all(data.users.map((user) => ProfileComment.updateRating(user._id)));

  console.log(`Loaded ${data.users.length} people and ${data.jobs.length} jobs.`);
  console.log(`Demo account: ${DEMO_ACCOUNT.username} / ${DEMO_ACCOUNT.password}`);
  const shown = process.env.ADMIN_PASSWORD ? '(ADMIN_PASSWORD from .env)' : adminPassword;
  console.log(`Admin account: adminuser / ${shown}`);
}

async function main() {
  require('../config/loadEnv');
  await mongoose.connect(process.env.MONGODB_URI);
  try {
    await populate();
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('Could not load the sample data:', err.message);
    process.exit(1);
  });
}

module.exports = { createSampleData, main, populate };
