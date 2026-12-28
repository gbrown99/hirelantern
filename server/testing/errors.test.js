const Job = require('../models/Job');
const { useDatabase, visitor } = require('./helpers');

useDatabase();

it('answers unknown addresses with JSON', async () => {
  const res = await visitor().get('/api/nothing-here');

  expect(res.status).toBe(404);
  expect(res.body).toEqual({ error: 'Not found' });
});

it('answers broken JSON with a 400', async () => {
  const res = await visitor()
    .post('/api/accounts/login')
    .set('Content-Type', 'application/json')
    .send('{"username":');

  expect(res.status).toBe(400);
});

it('keeps running and hides the details when the database fails', async () => {
  const log = jest.spyOn(console, 'error').mockImplementation(() => {});
  const find = jest.spyOn(Job, 'find').mockImplementation(() => {
    throw new Error('mongodb://user:secret@db is down');
  });

  const res = await visitor().get('/api/jobs');

  expect(res.status).toBe(500);
  expect(res.body).toEqual({ error: 'Something went wrong on our side' });
  expect(log).toHaveBeenCalledTimes(1);
  find.mockRestore();
  log.mockRestore();
  expect((await visitor().get('/api/jobs')).status).toBe(200);
});

it('does not say which software it runs on', async () => {
  const res = await visitor().get('/api/session');

  expect(res.headers['x-powered-by']).toBeUndefined();
  expect(res.headers['x-content-type-options']).toBe('nosniff');
});
