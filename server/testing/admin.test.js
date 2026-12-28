const Job = require('../models/Job');
const JobApplication = require('../models/JobApplication');
const ProfileComment = require('../models/ProfileComment');
const SupportTicket = require('../models/SupportTicket');
const User = require('../models/User');
const { createJob, createUser, signIn, signInAdmin, useDatabase, visitor } = require('./helpers');

useDatabase();

it.each([
  ['get', '/api/users'],
  ['patch', '/api/users/64b000000000000000000000'],
  ['delete', '/api/users/64b000000000000000000000'],
  ['get', '/api/tickets'],
  ['patch', '/api/tickets/64b000000000000000000000'],
  ['delete', '/api/tickets/64b000000000000000000000'],
  ['get', '/api/reports'],
])('%s %s is only for admins', async (method, path) => {
  const person = await signIn();

  expect((await visitor()[method](path)).status).toBe(401);
  expect((await person[method](path)).status).toBe(403);
});

describe('Accounts', () => {
  it('are listed without passwords or photos', async () => {
    const admin = await signInAdmin();
    await createUser({
      username: 'sam.lee',
      profilePhoto: { data: Buffer.from('PNG'), contentType: 'image/png' },
    });

    const res = await admin.get('/api/users');

    expect(res.body).toHaveLength(2);
    const sam = res.body.find((user) => user.username === 'sam.lee');
    expect(Object.keys(sam).sort()).toEqual([
      '_id',
      'createdAt',
      'email',
      'isAdmin',
      'isDisabled',
      'rating',
      'username',
    ]);
  });

  it('can be disabled and made admin, but nothing else about them changes', async () => {
    const [admin, person] = [await signInAdmin(), await createUser({ username: 'sam.lee' })];

    const res = await admin
      .patch(`/api/users/${person.id}`)
      .send({ isDisabled: true, isAdmin: true, username: 'renamed' });

    expect(res.body).toMatchObject({ isDisabled: true, isAdmin: true, username: 'sam.lee' });
  });

  it('are deleted along with everything that belongs to them', async () => {
    const [admin, leaving, staying] = [await signInAdmin(), await signIn(), await signIn()];
    const [theirJob, otherJob] = [await createJob(leaving.user), await createJob(staying.user)];
    await staying.post('/api/applications').send({ jobId: theirJob.id });
    await leaving.post('/api/applications').send({ jobId: otherJob.id });
    await leaving.post('/api/tickets').send({ title: 'Help' });
    const comments = (user) => `/api/profiles/${user.username}/comments`;
    await leaving.post(comments(staying.user)).send({ text: 'Awful.', rating: 1 });
    await staying.post(comments(leaving.user)).send({ text: 'Fine.', rating: 3 });

    expect((await admin.delete(`/api/users/${leaving.user.id}`)).status).toBe(204);

    expect(await Job.distinct('_id')).toEqual([otherJob._id]);
    expect(await JobApplication.countDocuments()).toBe(0);
    expect(await ProfileComment.countDocuments()).toBe(0);
    expect(await SupportTicket.countDocuments()).toBe(0);
    expect((await User.findById(staying.user.id)).rating).toBe(0);
    expect((await admin.delete(`/api/users/${leaving.user.id}`)).status).toBe(404);
  });

  it('cannot be your own, so there is always an admin', async () => {
    const admin = await signInAdmin();
    const path = `/api/users/${admin.user.id}`;

    expect((await admin.patch(path).send({ isAdmin: false })).status).toBe(400);
    expect((await admin.delete(path)).status).toBe(400);
    expect((await admin.get('/api/users')).status).toBe(200);
  });
});

describe('Support tickets', () => {
  const open = (person, fields) =>
    person.post('/api/tickets').send({ title: 'Apply button does nothing', ...fields });

  it('can be sent by anyone with an account', async () => {
    const person = await signIn();

    const res = await open(person, { description: 'Nothing happens.', resolved: true });

    expect(res.status).toBe(201);
    expect(res.body.ticketId).toMatch(/^TKT-[0-9A-F]{8}$/);
    expect(res.body.resolved).toBe(false);
    expect((await open(person, { title: ' ' })).status).toBe(400);
    expect((await open(visitor())).status).toBe(401);
  });

  it('are listed newest first, with who sent them', async () => {
    const [admin, person] = [await signInAdmin(), await signIn({ username: 'sam.lee' })];
    await open(person, { title: 'First' });
    await open(person, { title: 'Second' });

    const res = await admin.get('/api/tickets');

    expect(res.body.map((ticket) => ticket.title)).toEqual(['Second', 'First']);
    expect(res.body[0].createdBy.username).toBe('sam.lee');
  });

  it('can be resolved, opened again and deleted', async () => {
    const [admin, person] = [await signInAdmin(), await signIn()];
    const path = `/api/tickets/${(await open(person)).body._id}`;

    expect((await admin.patch(path).send({ resolved: true })).body.resolved).toBe(true);
    expect((await admin.patch(path).send({ resolved: false })).body.resolved).toBe(false);
    expect((await admin.delete(path)).status).toBe(204);
    expect((await admin.delete(path)).status).toBe(404);
    expect((await admin.patch(path).send({ resolved: true })).status).toBe(404);
  });
});

describe('Reports', () => {
  const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  it('count everything, and what is new in the chosen time', async () => {
    const admin = await signInAdmin();
    const [recent, older] = [
      await createUser({ createdAt: daysAgo(20), isDisabled: true }),
      await createUser({ createdAt: daysAgo(200) }),
    ];
    const jobs = [
      await createJob(recent, { createdAt: daysAgo(5) }),
      await createJob(recent, { createdAt: daysAgo(60), isActive: false }),
    ];
    await JobApplication.create([
      { user: older, job: jobs[0], status: 'accepted' },
      { user: admin.user, job: jobs[0], createdAt: daysAgo(100) },
    ]);
    await ProfileComment.create({ profile: recent, author: older, text: 'Hi' });
    await SupportTicket.create([
      { title: 'Open', createdBy: older },
      { title: 'Done', createdBy: older, resolved: true, createdAt: daysAgo(8) },
    ]);

    const report = async (range) => (await admin.get('/api/reports').query({ range })).body;

    expect(await report()).toEqual({
      users: { total: 3, new: 2, admin: 1, disabled: 1 },
      jobs: { total: 2, new: 1, active: 1 },
      applications: { total: 2, new: 1, pending: 1, accepted: 1, rejected: 0 },
      comments: { total: 1, new: 1 },
      tickets: { total: 2, new: 2, open: 1, resolved: 1 },
    });
    expect((await report('7d')).tickets.new).toBe(1);
    expect((await report('90d')).jobs.new).toBe(2);
    expect((await report('365d')).users.new).toBe(3);
    expect((await report('all')).applications.new).toBe(2);
  });
});
