import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ADMIN, makeJob, makeJobs, openSite } from './helpers';

const makeUser = (number, fields = {}) => ({
  _id: `user-${number}`,
  username: `person${number}`,
  email: `person${number}@example.com`,
  rating: 0,
  isAdmin: false,
  isDisabled: false,
  createdAt: '2026-01-15T12:00:00Z',
  ...fields,
});
const TICKET = {
  _id: 't1',
  ticketId: 'TKT-1234ABCD',
  title: 'Help',
  description: 'It broke.',
  resolved: false,
  createdAt: '2026-01-15T12:00:00Z',
  createdBy: { _id: 'user-1', username: 'person1' },
};
const YOU = makeUser(0, { _id: ADMIN.id, username: ADMIN.username, isAdmin: true });

const openDashboard = (routes = {}) =>
  openSite('/admin', {
    user: ADMIN,
    'GET /users': [YOU, makeUser(1)],
    'GET /jobs/all': makeJobs(2),
    'GET /tickets': [TICKET],
    ...routes,
  });

const row = async (text) => (await screen.findByText(text)).closest('li');

describe('Accounts', () => {
  it('can be disabled and made admin, except your own', async () => {
    const { person, requests } = openDashboard({
      'PATCH /users/user-1': (body) => makeUser(1, body),
    });
    const theirs = within(await row('person1@example.com'));

    await person.click(theirs.getByLabelText('Disabled'));

    await waitFor(() => expect(theirs.getByLabelText('Disabled')).toBeChecked());
    expect(requests.at(-1).body).toEqual({ isDisabled: true });
    expect(await row('This is you')).toHaveTextContent('adminuser');
    expect(within(await row('This is you')).queryByRole('checkbox')).toBeNull();
  });

  it('are only deleted after a question', async () => {
    const { person, requests } = openDashboard({ 'DELETE /users/user-1': null });
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValue(true);
    const button = await screen.findByRole('button', { name: 'Delete person1' });

    await person.click(button);
    expect(requests.some(({ method }) => method === 'DELETE')).toBe(false);
    await person.click(button);

    await waitFor(() => expect(button).not.toBeInTheDocument());
    expect(confirm.mock.calls[0][0]).toContain('listings, applications and comments');
    expect(screen.queryByText('Help')).not.toBeInTheDocument();
  });

  it('say so when a change does not work, and stay as they were', async () => {
    const { person } = openDashboard({ 'PATCH /users/user-1': new Error('Sign in first') });
    const theirs = within(await row('person1@example.com'));

    await person.click(theirs.getByLabelText('Admin'));

    expect(await screen.findByRole('alert')).toHaveTextContent('Sign in first');
    expect(theirs.getByLabelText('Admin')).not.toBeChecked();
  });

  it('can be searched', async () => {
    const { person } = openDashboard({
      'GET /users': [YOU, makeUser(1), makeUser(2, { username: 'Zoe' })],
    });

    await person.type(await screen.findByLabelText('Search users'), 'ZOE');

    expect(screen.getByText('Zoe')).toBeInTheDocument();
    expect(screen.queryByText('person1@example.com')).not.toBeInTheDocument();
  });

  it('move to the page before when the last one on a page is deleted', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const { person } = openDashboard({
      'GET /users': Array.from({ length: 9 }, (_, i) => makeUser(i + 1)),
      'DELETE /users/user-9': null,
    });
    await screen.findByText('person1@example.com');
    await person.click(screen.getByRole('button', { name: 'Next page' }));

    await person.click(screen.getByRole('button', { name: 'Delete person9' }));

    expect(await screen.findByText('person1@example.com')).toBeInTheDocument();
  });
});

describe('Jobs', () => {
  it('are edited one at a time, so a change goes to the right one', async () => {
    const { person, requests } = openDashboard({
      'GET /jobs/all': makeJobs(9),
      'PATCH /jobs/job-9': (body) => makeJob(9, { ...body, salary: Number(body.salary) }),
    });
    await person.click(await screen.findByRole('button', { name: 'Jobs' }));
    await person.click(screen.getByRole('button', { name: 'Edit Job 1' }));
    await person.click(screen.getByRole('button', { name: 'Close' }));
    await person.click(screen.getByRole('button', { name: 'Next page' }));

    await person.click(screen.getByRole('button', { name: 'Edit Job 9' }));
    expect(screen.getByLabelText('Title')).toHaveValue('Job 9');
    await person.clear(screen.getByLabelText(/^Salary/));
    await person.type(screen.getByLabelText(/^Salary/), '70000');
    await person.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(await screen.findByText(/\$70,000/)).toBeInTheDocument();
    expect(requests.at(-1)).toMatchObject({ path: '/jobs/job-9', body: { title: 'Job 9' } });
  });
});

describe('Tickets', () => {
  it('can be resolved', async () => {
    const { person } = openDashboard({
      'PATCH /tickets/t1': (body) => ({ ...TICKET, ...body }),
    });
    const box = await screen.findByLabelText('Resolved');

    await person.click(box);

    await waitFor(() => expect(box).toBeChecked());
  });
});

describe('Reports', () => {
  it('show the totals for the chosen time', async () => {
    const report = (added) => ({
      users: { total: 27, new: added, admin: 1, disabled: 0 },
      jobs: { total: 36, new: 0, active: 35 },
      applications: { total: 0, new: 0, pending: 0, accepted: 0, rejected: 0 },
      comments: { total: 0, new: 0 },
      tickets: { total: 0, new: 0, open: 0, resolved: 0 },
    });
    const { person } = openDashboard({
      'GET /reports': (_, query) => report(query === 'range=7d' ? 4 : 11),
    });
    await person.click(await screen.findByRole('button', { name: 'Reports' }));
    expect(await screen.findByText('27')).toBeInTheDocument();
    expect(screen.getByText('11')).toBeInTheDocument();

    await person.click(screen.getByRole('button', { name: 'Last 7 days' }));

    expect(await screen.findByText('4')).toBeInTheDocument();
  });
});
