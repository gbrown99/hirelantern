const { createJob, signIn, useDatabase, visitor } = require('./helpers');

useDatabase();

let poster, applicant, job;

beforeEach(async () => {
  poster = await signIn({ username: 'poster' });
  applicant = await signIn({ username: 'applicant' });
  job = await createJob(poster.user);
});

const apply = (person, jobId = job.id) => person.post('/api/applications').send({ jobId });

describe('Applying', () => {
  it('starts out as pending', async () => {
    const res = await apply(applicant);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ job: job.id, user: applicant.user.id, status: 'pending' });
  });

  it('works once for each job', async () => {
    await apply(applicant);

    const res = await apply(applicant);

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('You have already applied to this job');
  });

  it('is refused for your own job, a closed job and a job that is gone', async () => {
    const closed = await createJob(poster.user, { isActive: false });

    expect((await apply(poster)).status).toBe(403);
    expect((await apply(applicant, closed.id)).status).toBe(404);
    expect((await apply(applicant, '64b000000000000000000000')).status).toBe(404);
    expect((await apply(applicant, 'not-an-id')).status).toBe(404);
    expect((await apply(applicant, null)).status).toBe(400);
    expect((await apply(visitor())).status).toBe(401);
  });

  it('can be undone', async () => {
    await apply(applicant);

    expect((await applicant.delete(`/api/applications/${job.id}`)).status).toBe(204);
    expect((await applicant.delete(`/api/applications/${job.id}`)).status).toBe(404);
    expect((await apply(applicant)).status).toBe(201);
  });
});

describe('Seeing applications', () => {
  beforeEach(() => apply(applicant));

  it('only shows people their own', async () => {
    const res = await applicant.get('/api/applications/mine');

    expect(res.body).toHaveLength(1);
    expect(res.body[0].job).toMatchObject({ title: job.title, company: job.company });
    expect((await poster.get('/api/applications/mine')).body).toEqual([]);
    expect((await visitor().get('/api/applications/mine')).status).toBe(401);
  });

  it('shows the person who posted a job who applied', async () => {
    const res = await poster.get(`/api/applications/job/${job.id}`);

    expect(res.body).toHaveLength(1);
    expect(res.body[0].user).toEqual({
      _id: applicant.user.id,
      username: 'applicant',
      email: 'applicant@example.com',
    });
    expect((await applicant.get(`/api/applications/job/${job.id}`)).status).toBe(403);
    expect((await poster.get('/api/applications/job/64b000000000000000000000')).status).toBe(404);
  });
});

describe('Deciding on an application', () => {
  let path;

  beforeEach(async () => {
    path = `/api/applications/${(await apply(applicant)).body._id}`;
  });

  it('is up to the person who posted the job', async () => {
    const res = await poster.patch(path).send({ status: 'accepted' });

    expect(res.body).toMatchObject({ status: 'accepted', user: { username: 'applicant' } });
    expect((await applicant.patch(path).send({ status: 'accepted' })).status).toBe(403);
    expect((await visitor().patch(path)).status).toBe(401);
  });

  it('can be taken back', async () => {
    await poster.patch(path).send({ status: 'rejected' });

    expect((await poster.patch(path).send({ status: 'pending' })).body.status).toBe('pending');
  });

  it('needs a real status and a real application', async () => {
    expect((await poster.patch(path).send({ status: 'maybe' })).status).toBe(400);
    expect((await poster.patch(path)).status).toBe(400);
    await applicant.delete(`/api/applications/${job.id}`);
    expect((await poster.patch(path).send({ status: 'accepted' })).status).toBe(404);
  });
});
