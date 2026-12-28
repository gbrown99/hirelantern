const jwt = require('jsonwebtoken');

const User = require('../models/User');
const { PASSWORD, createUser, signIn, useDatabase, visitor } = require('./helpers');

useDatabase();

describe('Signing up', () => {
  const NEW_USER = { username: 'new.user', email: 'New@Example.com', password: PASSWORD };
  const signUp = (fields) =>
    visitor()
      .post('/api/accounts')
      .send({ ...NEW_USER, ...fields });

  it('creates an account and signs the person in', async () => {
    const res = await signUp();

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: expect.any(String), username: 'new.user', isAdmin: false });
    expect(res.headers['set-cookie'][0]).toMatch(/^session_token=.*HttpOnly/);
    const user = await User.findOne({ username: 'new.user' }).select('+password');
    expect(user.email).toBe('new@example.com');
    expect(user.password).toMatch(/^\$2b\$12\$/);
  });

  it('cannot be used to become an admin', async () => {
    const res = await signUp({ isAdmin: true, rating: 5 });

    expect(res.body.isAdmin).toBe(false);
    expect((await User.findById(res.body.id)).rating).toBe(0);
  });

  it.each([
    ['username', 'New.User', 'That username is already taken'],
    ['email', 'new@example.com', 'That email is already registered'],
  ])('refuses a %s that is in use, whatever its capitals', async (field, value, message) => {
    await signUp();

    const res = await signUp({
      username: 'someone.else',
      email: 'else@example.com',
      [field]: value,
    });

    expect(res.status).toBe(409);
    expect(res.body.error).toBe(message);
  });

  it('lets only one of two people have a name they both ask for at once', async () => {
    const results = await Promise.all([
      signUp({ email: 'first@example.com' }),
      signUp({ email: 'second@example.com' }),
    ]);

    expect(results.map((res) => res.status).sort()).toEqual([201, 409]);
  });

  it.each([
    [{ username: undefined }, 'A username is required'],
    [{ username: '   ' }, 'A username is required'],
    [{ username: 'a/b' }, 'Usernames are 3 to 30 letters'],
    [{ email: undefined }, 'An email address is required'],
    [{ email: 'not an email' }, 'Enter a valid email address'],
    [{ password: undefined }, 'Passwords need at least 8 characters'],
    [{ password: 'nocapital!' }, 'Passwords need at least 8 characters'],
    [{ password: ['Password123!'] }, 'Passwords need at least 8 characters'],
  ])('refuses %j', async (fields, message) => {
    const res = await signUp(fields);

    expect(res.status).toBe(400);
    expect(res.body.error).toContain(message);
  });

  it('saves a photo', async () => {
    const res = await visitor()
      .post('/api/accounts')
      .field(NEW_USER)
      .attach('profilePhoto', Buffer.from('PNGDATA'), 'me.png');

    expect(res.status).toBe(201);
    const photo = await visitor().get('/api/profiles/new.user/photo');
    expect(photo.headers['content-type']).toBe('image/png');
    expect(photo.body.toString()).toBe('PNGDATA');
  });

  it('refuses a photo that is too large or another kind of file', async () => {
    const attach = (data, name) =>
      visitor().post('/api/accounts').field(NEW_USER).attach('profilePhoto', data, name);

    const tooLarge = await attach(Buffer.alloc(5 * 1024 * 1024 + 1), 'me.png');
    const page = await attach(Buffer.from('<script>'), 'me.html');

    expect([tooLarge.status, page.status]).toEqual([400, 400]);
    expect(page.body.error).toBe('Photos have to be JPEG, PNG or WebP');
  });
});

describe('Signing in', () => {
  const login = (username, password = PASSWORD) =>
    visitor().post('/api/accounts/login').send({ username, password });

  it('works whatever the capitals in the username', async () => {
    const user = await createUser({ username: 'Sam.Lee' });

    const res = await login('sam.LEE');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: user.id, username: 'Sam.Lee', isAdmin: false });
  });

  it('does not say whether the username or the password was wrong', async () => {
    await createUser({ username: 'sam.lee' });

    const wrongPassword = await login('sam.lee', 'Wrong-password1');
    const unknownName = await login('nobody');

    expect(wrongPassword.status).toBe(401);
    expect(unknownName.status).toBe(401);
    expect(wrongPassword.body).toEqual(unknownName.body);
  });

  it.each(['sam.*', 'samXlee', '((('])('does not treat %s as a pattern', async (username) => {
    await createUser({ username: 'sam.lee' });

    expect((await login(username)).status).toBe(401);
  });

  it('only tells someone their account is disabled if the password is right', async () => {
    await createUser({ username: 'sam.lee', isDisabled: true });

    expect((await login('sam.lee', 'Wrong-password1')).status).toBe(401);
    const res = await login('sam.lee');
    expect(res.status).toBe(403);
    expect(res.body.error).toBe('Your account has been disabled');
  });

  it('needs both a username and a password, as text', async () => {
    expect((await login('sam.lee', null)).status).toBe(400);
    expect((await login({ $ne: null })).status).toBe(400);
  });
});

describe('Sessions', () => {
  const listings = (cookie) => visitor(cookie).get('/api/jobs/mine');
  const whoIs = async (cookie) => (await visitor(cookie).get('/api/session')).body.user;

  it('say who is signed in, if anyone', async () => {
    const { user, cookie } = await signIn({ username: 'sam.lee' });

    expect(await whoIs(cookie)).toEqual({ id: user.id, username: 'sam.lee', isAdmin: false });
    expect(await whoIs('')).toBeNull();
  });

  it('end on signing out', async () => {
    const { post } = await signIn();

    const res = await post('/api/accounts/logout');

    expect(res.status).toBe(204);
    expect(res.headers['set-cookie'][0]).toMatch(/^session_token=;.*Expires=Thu, 01 Jan 1970/);
  });

  it('cannot be forged', async () => {
    const { user } = await signIn();
    const forged = jwt.sign({ userId: user.id, version: 0 }, 'some other secret');
    const badId = jwt.sign({ userId: 'admin-1', version: 0 }, process.env.JWT_SECRET);

    for (const cookie of ['', `session_token=${forged}`, `session_token=${badId}`]) {
      expect((await listings(cookie)).status).toBe(401);
      expect(await whoIs(cookie)).toBeNull();
    }
  });

  it('stop working as soon as the account is disabled or deleted', async () => {
    const { user, cookie } = await signIn();

    await User.updateOne({ _id: user._id }, { isDisabled: true });
    expect((await listings(cookie)).status).toBe(403);
    expect(await whoIs(cookie)).toBeNull();

    await User.deleteOne({ _id: user._id });
    expect((await listings(cookie)).status).toBe(401);
  });

  it('take admin rights from the database, not from the token', async () => {
    const { user, cookie } = await signIn({ isAdmin: true });
    expect((await visitor(cookie).get('/api/users')).status).toBe(200);

    await User.updateOne({ _id: user._id }, { isAdmin: false });

    expect((await visitor(cookie).get('/api/users')).status).toBe(403);
  });
});

describe('Changing your account', () => {
  const change = (person, fields) =>
    person.put('/api/accounts/me').send({ currentPassword: PASSWORD, ...fields });

  it('needs the current password', async () => {
    const person = await signIn();

    const missing = await change(person, { currentPassword: '' });
    const wrong = await change(person, { currentPassword: 'Wrong-password1' });

    expect(missing.status).toBe(400);
    expect(wrong.status).toBe(401);
    expect((await visitor().put('/api/accounts/me')).status).toBe(401);
  });

  it('changes the name and email', async () => {
    const person = await signIn();

    const res = await change(person, { username: 'renamed', email: 'renamed@example.com' });

    expect(res.status).toBe(200);
    expect(res.body.username).toBe('renamed');
    expect((await User.findById(person.user.id)).email).toBe('renamed@example.com');
  });

  it('refuses a name or email that belongs to someone else', async () => {
    await createUser({ username: 'taken', email: 'taken@example.com' });
    const person = await signIn();

    expect((await change(person, { username: 'Taken' })).status).toBe(409);
    expect((await change(person, { email: 'taken@example.com' })).status).toBe(409);
  });

  it('signs out everywhere else when the password changes', async () => {
    const person = await signIn();

    expect((await change(person, { newPassword: 'too weak' })).status).toBe(400);
    const res = await change(person, { newPassword: 'New-password1' });

    expect(res.status).toBe(200);
    expect((await person.get('/api/jobs/mine')).status).toBe(401);
    const newCookie = res.headers['set-cookie'][0].split(';')[0];
    expect((await visitor(newCookie).get('/api/jobs/mine')).status).toBe(200);
  });

  it('saves a resume', async () => {
    const person = await signIn({ username: 'sam.lee' });
    const save = (resumeText) => person.put('/api/accounts/me/resume').send({ resumeText });

    expect((await save('Line cook, four years.')).status).toBe(200);
    expect((await save(42)).status).toBe(400);
    expect((await save('x'.repeat(20001))).status).toBe(400);

    const profile = await visitor().get('/api/profiles/sam.lee');
    expect(profile.body.resumeText).toBe('Line cook, four years.');
  });
});
