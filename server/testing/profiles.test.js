const mongoose = require('mongoose');

const User = require('../models/User');
const { createUser, signIn, signInAdmin, useDatabase, visitor } = require('./helpers');

useDatabase();

describe('Profiles', () => {
  it('show only what everyone may see', async () => {
    const user = await createUser({ username: 'sam.lee', resumeText: 'Line cook.' });

    const res = await visitor().get('/api/profiles/Sam.Lee');

    expect(res.body).toEqual({
      username: 'sam.lee',
      createdAt: user.createdAt.toISOString(),
      resumeText: 'Line cook.',
      rating: 0,
    });
  });

  it('answer 404 for someone who does not exist', async () => {
    for (const path of ['', '/photo', '/comments']) {
      expect((await visitor().get(`/api/profiles/ghost${path}`)).status).toBe(404);
    }
  });

  it('draw a photo for people who have none', async () => {
    await createUser({ username: 'sam.lee' });

    const res = await visitor().get('/api/profiles/sam.lee/photo');

    expect(res.headers['content-type']).toContain('image/svg+xml');
    expect(res.body.toString()).toContain('>S</text>');
  });
});

describe('Comments', () => {
  const PATH = '/api/profiles/employer/comments';
  let employer;

  beforeEach(async () => {
    employer = await createUser({ username: 'employer' });
  });

  const ratingOf = async (user) => (await User.findById(user._id)).rating;

  it('can be read by anyone, newest first', async () => {
    const first = await signIn({ username: 'first' });
    const second = await signIn({ username: 'second' });
    await first.post(PATH).send({ text: 'Paid on time.', rating: 5 });
    await second.post(PATH).send({ text: 'Slow to reply.' });

    const res = await visitor().get(PATH);

    expect(res.body.map((comment) => [comment.author.username, comment.text])).toEqual([
      ['second', 'Slow to reply.'],
      ['first', 'Paid on time.'],
    ]);
    expect(res.body[0].author.email).toBeUndefined();
  });

  it('change the average rating when they come and go', async () => {
    const people = [await signIn(), await signIn(), await signIn()];
    const [five] = await Promise.all([
      people[0].post(PATH).send({ text: 'Great.', rating: 5 }),
      people[1].post(PATH).send({ text: 'Fine.', rating: 4 }),
      people[2].post(PATH).send({ text: 'No rating from me.' }),
    ]);
    expect(five.status).toBe(201);
    await people[2].delete(`${PATH}/${new mongoose.Types.ObjectId()}`);
    expect(await ratingOf(employer)).toBe(4.5);

    await people[0].delete(`${PATH}/${five.body._id}`);

    expect(await ratingOf(employer)).toBe(4);
  });

  it('are limited to one for each person', async () => {
    const person = await signIn();
    await person.post(PATH).send({ text: 'Great.', rating: 5 });

    const res = await person.post(PATH).send({ text: 'Great again.', rating: 5 });

    expect(res.status).toBe(409);
    expect(res.body.error).toContain('You have already commented here');
  });

  it.each([
    [{ rating: 3 }, 'Write a comment first'],
    [{ text: '   ' }, 'Write a comment first'],
    [{ text: 'a'.repeat(1001) }, 'Comments can be up to 1000 characters'],
    [{ text: 'Hi', rating: 0 }, 'Ratings go from 1 to 5'],
    [{ text: 'Hi', rating: 6 }, 'Ratings go from 1 to 5'],
    [{ text: 'Hi', rating: 3.5 }, 'Ratings are whole numbers'],
  ])('are refused for %j', async (body, message) => {
    const person = await signIn();

    const res = await person.post(PATH).send(body);

    expect(res.status).toBe(400);
    expect(res.body.error).toBe(message);
  });

  it('are accepted at the edges of what is allowed', async () => {
    const [longest, lowest] = [await signIn(), await signIn()];

    expect((await longest.post(PATH).send({ text: 'a'.repeat(1000), rating: 5 })).status).toBe(201);
    expect((await lowest.post(PATH).send({ text: 'Hi', rating: 1 })).status).toBe(201);
  });

  it('need an account, and cannot be about yourself', async () => {
    const self = await signIn({ username: 'self' });

    expect((await visitor().post(PATH).send({ text: 'Hi' })).status).toBe(401);
    expect((await self.post('/api/profiles/self/comments').send({ text: 'Hi' })).status).toBe(403);
  });

  it('can be deleted by the author or an admin, and nobody else', async () => {
    const [author, other, admin] = [await signIn(), await signIn(), await signInAdmin()];
    const post = async (person) => (await person.post(PATH).send({ text: 'Hi' })).body._id;
    const own = `${PATH}/${await post(author)}`;
    const reported = `${PATH}/${await post(other)}`;

    expect((await visitor().delete(own)).status).toBe(401);
    expect((await other.delete(own)).status).toBe(403);
    expect((await author.delete(own)).status).toBe(204);
    expect((await author.delete(own)).status).toBe(404);
    expect((await admin.delete(reported)).status).toBe(204);
  });
});
