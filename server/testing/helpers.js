const crypto = require('crypto');
const os = require('os');
const mongoose = require('mongoose');
const request = require('supertest');

const app = require('../app');
const Job = require('../models/Job');
const User = require('../models/User');
const { hashPassword } = require('../utils/passwords');

const PASSWORD = 'Password123!';

// Connects a test file to a database of its own, and empties it after each test.
function useDatabase() {
  beforeAll(async () => {
    await mongoose.connect(process.env.TEST_MONGODB_URI, {
      dbName: `test-${crypto.randomUUID()}`,
      // The MongoDB driver loads os with import(), which Jest can't run, so pass it in.
      runtimeAdapters: { os },
    });
    // Wait for the unique indexes, or a duplicate can slip in before they exist.
    await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
  });
  afterEach(() => Promise.all(Object.values(mongoose.models).map((model) => model.deleteMany({}))));
  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
}

let visitors = 0;

// Someone with a browser, on an address of their own so tests don't share rate limits.
// A cookie from signIn makes them signed in.
function visitor(cookie = '') {
  visitors += 1;
  const address = `198.18.${Math.floor(visitors / 250)}.${visitors % 250}`;
  const send = (method) => (path) =>
    request(app)[method](path).set('X-Forwarded-For', address).set('Cookie', cookie);
  return {
    get: send('get'),
    post: send('post'),
    put: send('put'),
    patch: send('patch'),
    delete: send('delete'),
  };
}

let hashedPassword;

async function createUser(fields = {}) {
  hashedPassword ??= await hashPassword(PASSWORD);
  const username = fields.username ?? `user-${crypto.randomBytes(4).toString('hex')}`;
  return User.create({
    username,
    email: `${username}@example.com`,
    password: hashedPassword,
    ...fields,
  });
}

// Creates an account and signs in to it the way the site does.
async function signIn(fields = {}) {
  const user = await createUser(fields);
  const res = await visitor()
    .post('/api/accounts/login')
    .send({ username: user.username, password: PASSWORD });
  const cookie = res.headers['set-cookie'][0].split(';')[0];
  return { user, cookie, ...visitor(cookie) };
}

const signInAdmin = () => signIn({ isAdmin: true });

const JOB = {
  title: 'Site Carpenter',
  company: 'Hollowbrook Builders',
  jobType: 'full-time',
  industry: 'Construction',
  salary: 66000,
  location: 'Austin, TX',
  description: 'Framing and finish work on small buildings.',
};

const createJob = (createdBy, fields = {}) => Job.create({ ...JOB, createdBy, ...fields });

module.exports = {
  JOB,
  PASSWORD,
  createJob,
  createUser,
  signIn,
  signInAdmin,
  useDatabase,
  visitor,
};
