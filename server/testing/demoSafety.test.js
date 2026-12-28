const User = require('../models/User');
const { PASSWORD, createUser, signIn, useDatabase, visitor } = require('./helpers');

useDatabase();

describe('The sign-in limit', () => {
  const guess = (person, password, path = '/api/accounts/login') =>
    person.post(path).send({ username: 'target', password });

  beforeEach(() => createUser({ username: 'target' }));

  it('blocks a visitor after ten wrong passwords, but nobody else', async () => {
    const guesser = visitor();
    for (let i = 0; i < 10; i++) expect((await guess(guesser, 'wrong')).status).toBe(401);

    const blocked = await guess(guesser, PASSWORD);

    expect(blocked.status).toBe(429);
    expect(blocked.body.error).toBe('Too many sign-in attempts. Try again in 15 minutes.');
    expect((await guess(visitor(), PASSWORD)).status).toBe(200);
  });

  it('cannot be dodged with an extra slash in the address', async () => {
    const guesser = visitor();
    for (let i = 0; i < 10; i++) await guess(guesser, 'wrong');

    expect((await guess(guesser, 'wrong', '/api/accounts//login')).status).not.toBe(401);
  });

  it('does not count successful sign-ins', async () => {
    const person = visitor();
    for (let i = 0; i < 12; i++) expect((await guess(person, PASSWORD)).status).toBe(200);
  });
});

describe('The limit on changes', () => {
  it('stops a visitor after a hundred, but not from reading', async () => {
    const person = visitor();
    for (let i = 0; i < 100; i++) await person.post('/api/accounts/logout');

    const blocked = await person.post('/api/accounts/logout');

    expect(blocked.status).toBe(429);
    expect(blocked.body.error).toBe('Too many changes. Try again in 15 minutes.');
    expect((await person.get('/api/jobs')).status).toBe(200);
    expect((await visitor().post('/api/accounts/logout')).status).toBe(204);
  });
});

describe('Demo mode', () => {
  const signUp = (path = '/api/accounts') =>
    visitor()
      .post(path)
      .send({ username: 'newuser', email: 'new@example.com', password: PASSWORD });

  afterEach(() => {
    delete process.env.DEMO_MODE;
  });

  it('is off unless DEMO_MODE is true', async () => {
    expect((await visitor().get('/api/session')).body.demo).toBeNull();
    expect((await signUp()).status).toBe(201);
  });

  it('gives visitors the demo account and turns off sign-up', async () => {
    process.env.DEMO_MODE = 'true';

    const session = await visitor().get('/api/session');
    const res = await signUp();

    expect(session.body.demo).toEqual({ username: 'demouser', password: 'Try-It-Out-1' });
    expect(res.status).toBe(403);
    expect(res.body.error).toBe('Sign-up is turned off on the demo');
    await signUp('/api/accounts//');
    expect(await User.countDocuments()).toBe(0);
  });

  it('locks the demo account, so one visitor cannot lock the others out', async () => {
    const [demo, admin] = [
      await signIn({ username: 'demouser' }),
      await signIn({ username: 'adminuser' }),
    ];
    const change = (person, path = '/api/accounts/me') =>
      person.put(path).field('newPassword', 'New-password1').field('currentPassword', PASSWORD);
    process.env.DEMO_MODE = 'true';

    const res = await change(demo);

    expect(res.status).toBe(403);
    expect(res.body.error).toBe("The demo account can't be changed");
    await change(demo, '/api/accounts//me');
    expect((await demo.get('/api/jobs/mine')).status).toBe(200);
    expect((await change(admin)).status).toBe(200);
  });

  it('leaves a person called demouser alone when it is off', async () => {
    const person = await signIn({ username: 'demouser' });

    const res = await person
      .put('/api/accounts/me')
      .send({ username: 'renamed', currentPassword: PASSWORD });

    expect(res.status).toBe(200);
  });
});
