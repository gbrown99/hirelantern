import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ADMIN, openSite, SAM } from './helpers';

const DEMO = { username: 'demouser', password: 'Try-It-Out-1' };

describe('Pages', () => {
  it.each([
    ['/my-jobs', null],
    ['/my-applications', null],
    ['/admin', null],
    ['/admin', SAM],
  ])('sends people away from %s when it is not for them', async (path, user) => {
    openSite(path, { user });

    expect(await screen.findByText('No jobs match that search')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });

  it('says so when an address leads nowhere', async () => {
    openSite('/nothing-here');

    expect(await screen.findByText("There's nothing here")).toBeInTheDocument();
  });

  it('only mentions the demo on the demo', async () => {
    openSite('/', { demo: DEMO });

    expect(await screen.findByText(/^This is a demo/)).toBeInTheDocument();
  });

  it('does not mention it anywhere else', async () => {
    openSite('/');

    expect(await screen.findByRole('link', { name: 'HireLantern' })).toBeInTheDocument();
    expect(screen.queryByText(/^This is a demo/)).not.toBeInTheDocument();
  });
});

describe('The menu', () => {
  it('shows the dashboard only to admins', async () => {
    openSite('/', { user: ADMIN });

    expect(await screen.findByRole('link', { name: 'Dashboard' })).toBeInTheDocument();
  });

  it('opens and closes, and signs out', async () => {
    const { person } = openSite('/', { user: SAM, 'POST /accounts/logout': null });
    const button = await screen.findByRole('button', { name: 'sam.lee' });
    expect(screen.queryByRole('link', { name: 'Dashboard' })).not.toBeInTheDocument();

    await person.click(button);
    expect(screen.getByRole('link', { name: 'My Jobs' })).toHaveAttribute('href', '/my-jobs');
    await person.keyboard('{Escape}');
    expect(screen.queryByRole('link', { name: 'My Jobs' })).not.toBeInTheDocument();

    await person.click(button);
    await person.click(screen.getByRole('button', { name: 'Sign Out' }));
    expect(await screen.findByRole('button', { name: 'Sign In' })).toBeInTheDocument();
  });

  it('sends a message to support', async () => {
    const { person, dialog, requests } = openSite('/', {
      user: SAM,
      'POST /tickets': { ticketId: 'TKT-1234ABCD' },
    });
    await person.click(await screen.findByRole('button', { name: 'sam.lee' }));
    await person.click(screen.getByRole('button', { name: 'Contact Support' }));

    await person.type(screen.getByLabelText('What is it about?'), 'Help');
    await person.click(screen.getByRole('button', { name: 'Send' }));

    await waitFor(async () => expect(await dialog()).toHaveTextContent('TKT-1234ABCD'));
    expect(requests.at(-1).body).toEqual({ title: 'Help', description: '' });
  });
});

describe('Signing in', () => {
  it('shows what went wrong, then signs in', async () => {
    const { person } = openSite('/', {
      'POST /accounts/login': ({ password }) =>
        password === 'right' ? SAM : new Error('That username or password is wrong'),
    });
    await person.click(await screen.findByRole('button', { name: 'Sign In' }));
    await person.type(screen.getByLabelText('Username'), 'sam.lee');
    await person.type(screen.getByLabelText('Password'), 'wrong{Enter}');
    expect(await screen.findByRole('alert')).toHaveTextContent('That username or password');

    await person.clear(screen.getByLabelText('Password'));
    await person.type(screen.getByLabelText('Password'), 'right{Enter}');

    expect(await screen.findByRole('button', { name: 'sam.lee' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('is filled in on the demo, where nobody can sign up', async () => {
    const { person, requests } = openSite('/', { demo: DEMO, 'POST /accounts/login': SAM });
    await person.click(await screen.findByRole('button', { name: 'Sign In' }));
    expect(screen.queryByText(/New here/)).not.toBeInTheDocument();

    await person.click(screen.getAllByRole('button', { name: 'Sign In' }).at(-1));

    expect(await screen.findByRole('button', { name: 'sam.lee' })).toBeInTheDocument();
    expect(requests.find(({ method }) => method === 'POST').body).toEqual(DEMO);
  });
});

describe('Signing up', () => {
  it('checks that the password was typed the same way twice', async () => {
    const { person, requests } = openSite('/', { 'POST /accounts': SAM });
    await person.click(await screen.findByRole('button', { name: 'Sign In' }));
    await person.click(screen.getByRole('button', { name: 'Create an account' }));
    await person.type(screen.getByLabelText('Username'), 'sam.lee');
    await person.type(screen.getByLabelText('Email'), 'sam@example.com');
    await person.type(screen.getByLabelText('Password'), 'Password1!');
    await person.type(screen.getByLabelText('Repeat the password'), 'Password2!');
    const submit = screen.getByRole('button', { name: 'Create Account' });
    await person.click(submit);
    expect(await screen.findByRole('alert')).toHaveTextContent("aren't the same");

    await person.type(screen.getByLabelText('Repeat the password'), '{Backspace}{Backspace}1!');
    await person.click(submit);

    expect(await screen.findByRole('button', { name: 'sam.lee' })).toBeInTheDocument();
    expect(requests.find(({ path }) => path === '/accounts').body).toMatchObject({
      username: 'sam.lee',
      email: 'sam@example.com',
      password: 'Password1!',
    });
  });
});
