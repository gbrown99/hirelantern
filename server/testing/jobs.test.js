const Job = require('../models/Job');
const JobApplication = require('../models/JobApplication');
const {
  JOB,
  createJob,
  createUser,
  signIn,
  signInAdmin,
  useDatabase,
  visitor,
} = require('./helpers');

useDatabase();

const titles = (res) => res.body.map((job) => job.title);

describe('The job board', () => {
  const search = (query = {}) => visitor().get('/api/jobs').query(query);

  beforeEach(async () => {
    const poster = await createUser({ username: 'poster', rating: 4.5 });
    const day = (number) => new Date(2026, 0, number);
    await createJob(poster, {
      title: 'C++ Developer',
      industry: 'Engineering',
      salary: 90000,
      createdAt: day(1),
    });
    await createJob(poster, {
      title: 'baker',
      company: 'Juniper Row',
      jobType: 'part-time',
      industry: 'Hospitality',
      salary: 30000,
      createdAt: day(3),
    });
    await createJob(poster, {
      title: 'Accountant',
      description: 'Balance the books for a bakery.',
      industry: 'Finance',
      salary: 70000,
      createdAt: day(2),
    });
    await createJob(poster, { title: 'Old listing', isActive: false });
  });

  it('shows open jobs to everyone, newest first', async () => {
    const res = await search();

    expect(titles(res)).toEqual(['baker', 'Accountant', 'C++ Developer']);
    expect(res.body[0].createdBy).toMatchObject({ username: 'poster', rating: 4.5 });
    expect(res.body[0].createdBy.email).toBeUndefined();
  });

  it.each([
    ['words in the title', { q: 'ACCOUNT' }, ['Accountant']],
    ['symbols', { q: 'C++' }, ['C++ Developer']],
    ['the company', { q: 'juniper' }, ['baker']],
    ['the description', { q: 'bakery' }, ['Accountant']],
    ['job type', { jobType: 'part-time' }, ['baker']],
    ['industry', { industry: 'Finance' }, ['Accountant']],
    ['a minimum salary', { minSalary: 70000 }, ['Accountant', 'C++ Developer']],
    ['several things at once', { q: 'c', minSalary: 80000 }, ['C++ Developer']],
    ['something nobody posted', { q: 'astronaut' }, []],
  ])('can be searched by %s', async (_, query, expected) => {
    expect(titles(await search(query))).toEqual(expected);
  });

  it.each([
    ['date-asc', ['C++ Developer', 'Accountant', 'baker']],
    ['title-asc', ['Accountant', 'baker', 'C++ Developer']],
    ['title-desc', ['C++ Developer', 'baker', 'Accountant']],
    ['industry-asc', ['C++ Developer', 'Accountant', 'baker']],
    ['nonsense', ['baker', 'Accountant', 'C++ Developer']],
  ])('can be sorted by %s', async (sort, expected) => {
    expect(titles(await search({ sort }))).toEqual(expected);
  });

  it('does not run database operators from the address', async () => {
    expect(titles(await search({ 'jobType[$ne]': 'part-time' }))).toHaveLength(3);
  });
});

describe('Posting a job', () => {
  it('saves it under the person who posted it', async () => {
    const { user, post } = await signIn({ username: 'poster' });

    const res = await post('/api/jobs').send({
      ...JOB,
      createdBy: 'someone else',
      title: '  Baker ',
    });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      title: 'Baker',
      isActive: true,
      createdBy: { username: 'poster' },
    });
    expect((await Job.findById(res.body._id)).createdBy.equals(user._id)).toBe(true);
  });

  it('needs an account', async () => {
    expect((await visitor().post('/api/jobs').send(JOB)).status).toBe(401);
  });

  it.each([
    ['title', undefined, 'A title is required'],
    ['title', 'ab', 'The title needs at least 3 characters'],
    ['company', 'a', 'The company needs at least 2 characters'],
    ['jobType', 'gig', 'Choose a job type from the list'],
    ['industry', '  ', 'An industry is required'],
    ['salary', 0, 'The salary has to be above zero'],
    ['salary', -5, 'The salary has to be above zero'],
    ['salary', 'lots', 'The salary has to be a number'],
    ['location', '', 'A location is required'],
    ['description', 'Too short', 'The description needs at least 10 characters'],
  ])('refuses a %s of %j', async (field, value, message) => {
    const { post } = await signIn();

    const res = await post('/api/jobs').send({ ...JOB, [field]: value });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe(message);
  });
});

describe('Your own listings', () => {
  it('include the ones that are turned off, and nobody else’s', async () => {
    const [mine, other] = [await signIn(), await signIn()];
    await createJob(mine.user, { title: 'Open' });
    await createJob(mine.user, { title: 'Closed', isActive: false });
    await createJob(other.user, { title: 'Not mine' });

    expect(titles(await mine.get('/api/jobs/mine')).sort()).toEqual(['Closed', 'Open']);
    expect((await visitor().get('/api/jobs/mine')).status).toBe(401);
  });
});

describe('Editing a job', () => {
  it('works for the owner and for admins', async () => {
    const [owner, admin] = [await signIn(), await signInAdmin()];
    const job = await createJob(owner.user);

    const edited = await owner.patch(`/api/jobs/${job.id}`).send({ salary: 70000 });
    const closed = await admin.patch(`/api/jobs/${job.id}`).send({ isActive: false });

    expect(edited.body).toMatchObject({ salary: 70000, title: JOB.title });
    expect(closed.body).toMatchObject({ salary: 70000, isActive: false });
  });

  it('cannot change who owns it', async () => {
    const [owner, other] = [await signIn(), await signIn()];
    const job = await createJob(owner.user);

    await owner
      .patch(`/api/jobs/${job.id}`)
      .send({ title: 'Lead Carpenter', createdBy: other.user.id });

    const saved = await Job.findById(job.id);
    expect(saved.title).toBe('Lead Carpenter');
    expect(saved.createdBy.equals(owner.user._id)).toBe(true);
  });

  it('is refused for everyone else, and for bad values', async () => {
    const [owner, other] = [await signIn(), await signIn()];
    const path = `/api/jobs/${(await createJob(owner.user)).id}`;

    expect((await visitor().patch(path)).status).toBe(401);
    expect((await other.patch(path).send({ salary: 1 })).status).toBe(403);
    expect((await owner.patch(path).send({ salary: 'lots' })).status).toBe(400);
    expect((await owner.patch('/api/jobs/not-an-id')).status).toBe(404);
  });
});

describe('Admins', () => {
  it('see every job, open or not', async () => {
    const [admin, person] = [await signInAdmin(), await signIn()];
    await createJob(person.user);
    await createJob(person.user, { isActive: false });

    expect((await admin.get('/api/jobs/all')).body).toHaveLength(2);
    expect((await person.get('/api/jobs/all')).status).toBe(403);
  });

  it('delete a job together with its applications', async () => {
    const [admin, poster, applicant] = [await signInAdmin(), await signIn(), await signIn()];
    const path = `/api/jobs/${(await createJob(poster.user)).id}`;
    await applicant.post('/api/applications').send({ jobId: path.split('/').pop() });

    expect((await poster.delete(path)).status).toBe(403);
    expect((await admin.delete(path)).status).toBe(204);
    expect((await admin.delete(path)).status).toBe(404);
    expect(await JobApplication.countDocuments()).toBe(0);
  });
});
