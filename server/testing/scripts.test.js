const checkEnv = require('../config/checkEnv');
const Job = require('../models/Job');
const JobApplication = require('../models/JobApplication');
const User = require('../models/User');
const { populate } = require('../scripts/populate-db');
const msUntilReset = require('../scripts/reset-nightly');
const { useDatabase, visitor } = require('./helpers');

useDatabase();

describe('The sample data', () => {
  let log;

  beforeEach(() => {
    log = jest.spyOn(console, 'log').mockImplementation(() => {});
    process.env.ADMIN_PASSWORD = 'Sample-admin1';
  });

  afterEach(() => {
    log.mockRestore();
    delete process.env.ADMIN_PASSWORD;
  });

  it('gives the demo account something to look at', async () => {
    await populate();

    const demo = await User.findByUsername('demouser');
    const listings = await Job.find({ createdBy: demo._id, isActive: true });
    expect(listings).toHaveLength(3);
    for (const listing of listings) {
      expect(await JobApplication.countDocuments({ job: listing })).toBeGreaterThan(1);
    }
    expect(await JobApplication.countDocuments({ user: demo._id })).toBe(4);
    expect(demo.rating).toBeGreaterThan(0);
    expect((await visitor().get('/api/jobs')).body.length).toBeGreaterThan(24);
  });

  it('has a demo account and an admin who can sign in', async () => {
    await populate();
    const login = (username, password) =>
      visitor().post('/api/accounts/login').send({ username, password });

    expect((await login('demouser', 'Try-It-Out-1')).body.isAdmin).toBe(false);
    expect((await login('adminuser', 'Sample-admin1')).body.isAdmin).toBe(true);
    expect(log.mock.calls.flat().join(' ')).not.toContain('Sample-admin1');
  });

  it('replaces what was there, and comes out the same each time', async () => {
    const read = async () => (await visitor().get('/api/jobs')).body.map((job) => job.title);
    await populate();
    const first = await read();
    await Job.create({
      ...(await Job.findOne().lean()),
      _id: undefined,
      title: 'Added by a visitor',
    });

    await populate();

    expect(await read()).toEqual(first);
  });
});

describe('The nightly reset', () => {
  it('waits until 11:00 UTC the same day', () => {
    expect(msUntilReset(new Date('2026-01-05T09:30:00Z'))).toBe(90 * 60 * 1000);
  });

  it('waits until the next day once 11:00 has passed', () => {
    expect(msUntilReset(new Date('2026-01-05T11:00:00Z'))).toBe(24 * 60 * 60 * 1000);
  });
});

describe('Checking the settings', () => {
  const settings = { MONGODB_URI: 'mongodb://localhost/test', JWT_SECRET: 'x'.repeat(32) };

  it('accepts a long secret in production, and a short one in development', () => {
    expect(checkEnv({ ...settings, NODE_ENV: 'production' })).toBeNull();
    expect(checkEnv({ ...settings, JWT_SECRET: 'short' })).toBeNull();
  });

  it('names what is missing', () => {
    expect(checkEnv({ ...settings, MONGODB_URI: '' })).toContain('MONGODB_URI is missing');
    expect(checkEnv({ ...settings, JWT_SECRET: '' })).toContain('JWT_SECRET is missing');
    expect(checkEnv({ ...settings, JWT_SECRET: 'short', NODE_ENV: 'production' })).toContain(
      'too short',
    );
  });
});
