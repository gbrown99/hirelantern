import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

import App from '../App';

export const SAM = { id: 'sam-id', username: 'sam.lee', isAdmin: false };
export const ADMIN = { id: 'admin-id', username: 'adminuser', isAdmin: true };

export const makeJob = (number, fields = {}) => ({
  _id: `job-${number}`,
  title: `Job ${number}`,
  company: 'Juniper Row',
  jobType: 'full-time',
  industry: 'Hospitality',
  salary: 50000,
  location: 'Remote',
  description: 'Bake bread.',
  isActive: true,
  createdAt: '2026-01-15T12:00:00Z',
  createdBy: { _id: 'poster-id', username: 'poster', rating: 4.5 },
  ...fields,
});

export const makeJobs = (count) => Array.from({ length: count }, (_, i) => makeJob(i + 1));

// Stands in for the server. Routes look like { 'GET /jobs': [...] }. An answer can be the
// data, a function that gets the request body, or an Error for a request that fails.
// Returns the list of requests that were made.
export function fakeServer(routes = {}) {
  const requests = [];
  const answers = {
    'GET /session': { user: null, demo: null },
    'GET /jobs': [],
    'GET /applications/mine': [],
    ...routes,
  };
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (address, { method, body }) => {
    const [path, query = ''] = address.replace(/^\/api/, '').split('?');
    const data = body instanceof FormData ? Object.fromEntries(body) : body && JSON.parse(body);
    requests.push({ method, path, query, body: data });
    let answer = answers[`${method} ${path}`];
    if (typeof answer === 'function') answer = answer(data, query);
    if (answer === undefined) throw new Error(`No answer for ${method} ${address}`);
    const failed = answer instanceof Error;
    return {
      ok: !failed,
      status: failed ? 400 : answer === null ? 204 : 200,
      json: async () => (failed ? { error: answer.message } : answer),
    };
  });
  return requests;
}

// Opens the site at an address, the way a browser would.
export function openSite(path = '/', { user = null, demo = null, ...routes } = {}) {
  window.history.replaceState(null, '', path);
  const requests = fakeServer({ 'GET /session': { user, demo }, ...routes });
  render(<App />);
  return { requests, person: userEvent.setup(), dialog: () => screen.findByRole('dialog') };
}
