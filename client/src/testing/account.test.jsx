import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { makeJob, openSite, SAM } from './helpers';

const PROFILE = {
  username: 'sam.lee',
  createdAt: '2026-01-15T12:00:00Z',
  resumeText: 'Line cook.',
  rating: 4.5,
};
const comment = (id, author, fields = {}) => ({
  _id: id,
  author: { _id: `${author}-id`, username: author },
  text: `From ${author}`,
  rating: null,
  createdAt: '2026-02-01T12:00:00Z',
  ...fields,
});

describe('My Applications', () => {
  it('shows each job with its status', async () => {
    openSite('/my-applications', {
      user: SAM,
      'GET /applications/mine': [
        { _id: 'a', job: makeJob(1), status: 'accepted', createdAt: '2026-01-20T12:00:00Z' },
      ],
    });

    const item = await screen.findByRole('listitem');
    expect(item).toHaveTextContent('Job 1 at Juniper Row');
    expect(item).toHaveTextContent('Applied Jan 20, 2026');
    expect(item).toHaveTextContent('accepted');
  });
});

describe('My Jobs', () => {
  it('shows who applied, and lets you decide and change your mind', async () => {
    const application = {
      _id: 'a',
      status: 'pending',
      createdAt: '2026-01-20T12:00:00Z',
      user: { username: 'alex.kim', email: 'alex.kim@example.com' },
    };
    const { person, requests } = openSite('/my-jobs', {
      user: SAM,
      'GET /jobs/mine': [makeJob(1, { isActive: false })],
      'GET /applications/job/job-1': [application],
      'PATCH /applications/a': ({ status }) => ({ ...application, status }),
    });
    expect(await screen.findByText(/not on the job board/)).toBeInTheDocument();
    expect(requests.some(({ path }) => path.startsWith('/applications/job'))).toBe(false);

    await person.click(screen.getByText('Applicants'));
    await person.click(await screen.findByRole('button', { name: 'Accept' }));
    await person.click(await screen.findByRole('button', { name: 'Undo' }));

    expect(await screen.findByRole('button', { name: 'Reject' })).toBeInTheDocument();
    expect(requests.slice(-2).map(({ body }) => body.status)).toEqual(['accepted', 'pending']);
  });
});

describe('Profiles', () => {
  const routes = { 'GET /profiles/sam.lee': PROFILE, 'GET /profiles/sam.lee/comments': [] };

  it('say so when nobody has that name', async () => {
    openSite('/user/ghost', {
      'GET /profiles/ghost': new Error("That person doesn't have an account"),
    });

    expect(await screen.findByText("That person doesn't have an account")).toBeInTheDocument();
  });

  it('can be edited by their owner', async () => {
    const { person, requests } = openSite('/user/sam.lee', {
      user: SAM,
      ...routes,
      'PUT /accounts/me': { ...SAM, username: 'samuel.lee' },
      'GET /profiles/samuel.lee': { ...PROFILE, username: 'samuel.lee' },
      'GET /profiles/samuel.lee/comments': [],
    });
    await person.click(await screen.findByRole('button', { name: 'Edit Profile' }));
    await person.clear(screen.getByLabelText('Username'));
    await person.type(screen.getByLabelText('Username'), 'samuel.lee');
    await person.type(screen.getByLabelText('Current password'), 'Password1!');

    await person.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(await screen.findByRole('heading', { name: 'samuel.lee' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/user/samuel.lee');
    const menu = screen.getByRole('button', { name: 'samuel.lee' });
    expect(menu.querySelector('img').src).toContain('/samuel.lee/photo?v=1'); // Not the old photo.
    const saved = requests.find(({ method }) => method === 'PUT').body;
    expect(saved).toMatchObject({ username: 'samuel.lee', currentPassword: 'Password1!' });

    await person.click(screen.getByRole('button', { name: 'Edit Profile' }));
    const form = screen.getByRole('dialog');
    expect(form.querySelector('img').src).toContain('/samuel.lee/photo?v=1');
  });

  it('have a resume their owner can change', async () => {
    const { person } = openSite('/user/sam.lee', {
      user: SAM,
      ...routes,
      'PUT /accounts/me/resume': (body) => body,
    });
    await person.click(await screen.findByRole('button', { name: 'Edit Resume' }));
    const box = screen.getByRole('textbox');
    expect(box).toHaveValue('Line cook.');

    await person.type(box, ' Baker.');
    await person.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Line cook. Baker.')).toBeInTheDocument();
  });

  it('cannot be edited by anyone else', async () => {
    openSite('/user/sam.lee', { user: { ...SAM, id: 'x', username: 'someone' }, ...routes });

    expect(await screen.findByRole('button', { name: 'Report' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit Profile' })).not.toBeInTheDocument();
  });
});

describe('Comments', () => {
  const visitor = { id: 'visitor-id', username: 'visitor', isAdmin: false };

  it('can be added once, with a rating', async () => {
    let rating = 4.5;
    const { person, requests } = openSite('/user/sam.lee', {
      user: visitor,
      'GET /profiles/sam.lee': () => ({ ...PROFILE, rating }),
      'GET /profiles/sam.lee/comments': [comment('1', 'alex')],
      'POST /profiles/sam.lee/comments': (body) => {
        rating = 4.8;
        return comment('2', 'visitor', body);
      },
    });
    await person.click(await screen.findByRole('button', { name: '5 stars' }));
    await person.type(screen.getByRole('textbox'), 'Paid on time.');
    await person.click(screen.getByRole('button', { name: 'Post Comment' }));

    const items = await screen.findAllByRole('listitem');
    expect(items[0]).toHaveTextContent('Paid on time.');
    expect(within(items[0]).getByRole('img')).toHaveAccessibleName('5 out of 5 stars');
    expect(screen.queryByRole('button', { name: 'Post Comment' })).not.toBeInTheDocument();
    expect(await screen.findByText('4.8')).toBeInTheDocument();
    expect(requests.find(({ method }) => method === 'POST').body).toEqual({
      text: 'Paid on time.',
      rating: 5,
    });
  });

  it('can only be deleted by their author', async () => {
    const { person } = openSite('/user/sam.lee', {
      user: visitor,
      'GET /profiles/sam.lee': PROFILE,
      'GET /profiles/sam.lee/comments': [comment('1', 'alex'), comment('2', 'visitor')],
      'DELETE /profiles/sam.lee/comments/2': null,
    });
    await screen.findByText('From alex');
    expect(screen.queryByRole('button', { name: "Delete alex's comment" })).toBeNull();

    await person.click(screen.getByRole('button', { name: "Delete visitor's comment" }));

    await waitFor(() => expect(screen.queryByText('From visitor')).not.toBeInTheDocument());
  });

  it('ask visitors to sign in', async () => {
    const { person, dialog } = openSite('/user/sam.lee', {
      'GET /profiles/sam.lee': PROFILE,
      'GET /profiles/sam.lee/comments': [],
    });

    await person.click(await screen.findByRole('button', { name: 'Sign in to leave a comment' }));

    expect(await dialog()).toHaveAccessibleName('Sign In');
  });
});
