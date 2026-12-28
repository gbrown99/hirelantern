import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { makeJob, makeJobs, openSite, SAM } from './helpers';

const titles = () => screen.queryAllByRole('heading', { level: 2 }).map((h) => h.textContent);

describe('The list of jobs', () => {
  it('shows a job with who posted it', async () => {
    openSite('/', { 'GET /jobs': [makeJob(1)] });

    const card = await screen.findByRole('article');
    for (const text of ['Job 1', 'Juniper Row', '$50,000', 'Full-time', 'Hospitality', '4.5']) {
      expect(card).toHaveTextContent(text);
    }
    expect(within(card).getByRole('link')).toHaveAttribute('href', '/user/poster');
    expect(screen.getByRole('status')).toHaveTextContent('1 job');
  });

  it('has pages, and remembers which one in the address', async () => {
    const { person } = openSite('/?page=2', { 'GET /jobs': makeJobs(17) });

    await screen.findByText('Page 2 of 3');
    expect(titles()).toHaveLength(8);
    await person.click(screen.getByRole('button', { name: 'Next page' }));

    expect(titles()).toEqual(['Job 17']);
    expect(window.location.search).toBe('?page=3');
  });

  it('says so when there is a problem', async () => {
    openSite('/', { 'GET /jobs': new Error('Something went wrong on our side') });

    expect(await screen.findByText('Something went wrong on our side')).toBeInTheDocument();
  });
});

describe('Searching', () => {
  it('asks the server and keeps the search in the address', async () => {
    const { person, requests } = openSite('/?page=2', {
      'GET /jobs': (_, query) => (query ? [makeJob(3)] : makeJobs(9)),
    });
    await screen.findByText('Page 2 of 2');

    await person.type(screen.getByLabelText('Search'), 'baker');
    await person.selectOptions(screen.getByLabelText('Job type'), 'Part-time');
    await person.click(screen.getByRole('button', { name: 'Search' }));

    await waitFor(() => expect(titles()).toEqual(['Job 3']));
    expect(window.location.search).toBe('?q=baker&jobType=part-time');
    expect(requests.at(-1).query).toBe('q=baker&jobType=part-time');
  });

  it('starts from the search in the address, and can be cleared', async () => {
    const { person } = openSite('/?q=baker&sort=title-asc', {
      'GET /jobs': (_, query) => (query ? [] : makeJobs(2)),
    });
    expect(await screen.findByText('No jobs match that search')).toBeInTheDocument();
    expect(screen.getByLabelText('Search')).toHaveValue('baker');
    expect(screen.getByLabelText('Sort by')).toHaveValue('title-asc');

    await person.click(screen.getByRole('button', { name: 'Clear' }));

    await waitFor(() => expect(titles()).toHaveLength(2));
    expect(screen.getByLabelText('Search')).toHaveValue('');
  });
});

describe('Applying', () => {
  it('asks visitors to sign in first', async () => {
    const { person, dialog, requests } = openSite('/', { 'GET /jobs': [makeJob(1)] });

    await person.click(await screen.findByRole('button', { name: 'Apply' }));

    expect(await dialog()).toHaveAccessibleName('Sign In');
    expect(requests.every(({ method }) => method === 'GET')).toBe(true);
  });

  it('can be done and undone', async () => {
    const { person, requests } = openSite('/', {
      user: SAM,
      'GET /jobs': makeJobs(2),
      'GET /applications/mine': [{ _id: 'a', job: makeJob(2) }],
      'POST /applications': {},
      'DELETE /applications/job-1': null,
    });
    const [first, second] = await screen.findAllByRole('article');
    expect(await within(second).findByRole('button', { name: 'Withdraw' })).toBeInTheDocument();

    await person.click(within(first).getByRole('button', { name: 'Apply' }));
    await person.click(await within(first).findByRole('button', { name: 'Withdraw' }));

    expect(await within(first).findByRole('button', { name: 'Apply' })).toBeInTheDocument();
    expect(requests.slice(-2).map(({ method, body }) => [method, body])).toEqual([
      ['POST', { jobId: 'job-1' }],
      ['DELETE', undefined],
    ]);
  });

  it('says why when it does not work', async () => {
    const { person } = openSite('/', {
      user: SAM,
      'GET /jobs': [makeJob(1)],
      'POST /applications': new Error('This job is no longer open'),
    });

    await person.click(await screen.findByRole('button', { name: 'Apply' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('This job is no longer open');
    expect(screen.getByRole('button', { name: 'Apply' })).toBeInTheDocument();
  });

  it('is not offered for your own job, which you can edit instead', async () => {
    openSite('/', {
      user: SAM,
      'GET /jobs': [makeJob(1, { createdBy: { _id: SAM.id, username: SAM.username, rating: 0 } })],
    });

    expect(await screen.findByRole('button', { name: 'Edit' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Apply' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Report/ })).not.toBeInTheDocument();
  });
});

describe('Listings', () => {
  it('can be posted', async () => {
    const { person, requests } = openSite('/', {
      user: SAM,
      'GET /jobs': makeJobs(1),
      'POST /jobs': (body) => makeJob(2, body),
    });
    await person.click(await screen.findByRole('button', { name: 'Create Listing' }));

    await person.type(screen.getByLabelText('Title'), 'Baker');
    await person.type(screen.getByLabelText('Company'), 'Good Bread');
    await person.selectOptions(screen.getAllByLabelText('Industry').at(-1), 'Retail');
    await person.type(screen.getByLabelText(/^Salary/), '41000');
    await person.type(screen.getByLabelText('Location'), 'Remote');
    await person.type(screen.getByLabelText('Description'), 'Early mornings.');
    await person.click(screen.getByRole('button', { name: 'Post Job' }));

    await waitFor(() => expect(titles()).toEqual(['Baker', 'Job 1']));
    expect(requests.at(-1).body).toEqual({
      title: 'Baker',
      company: 'Good Bread',
      jobType: 'full-time',
      industry: 'Retail',
      salary: '41000',
      location: 'Remote',
      description: 'Early mornings.',
      isActive: true,
    });
  });

  it('leave the board when they are turned off', async () => {
    const own = { createdBy: { _id: SAM.id, username: SAM.username, rating: 0 } };
    const { person } = openSite('/', {
      user: SAM,
      'GET /jobs': [makeJob(1, own), makeJob(2)],
      'PATCH /jobs/job-1': (body) => makeJob(1, { ...own, ...body }),
    });
    await person.click(await screen.findByRole('button', { name: 'Edit' }));

    await person.click(screen.getByLabelText('Show it on the job board'));
    await person.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => expect(titles()).toEqual(['Job 2']));
  });
});
