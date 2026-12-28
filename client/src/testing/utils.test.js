import { describe, expect, it, vi } from 'vitest';

import api from '../api';
import { formatSalary } from '../utils/format';
import { getSalaryLevel } from '../utils/jobs';
import { getPage } from '../utils/lists';

describe('api', () => {
  const answerWith = (response) => vi.spyOn(globalThis, 'fetch').mockResolvedValue(response);

  it('throws the message from the server', async () => {
    answerWith({ ok: false, status: 409, json: async () => ({ error: 'Already taken' }) });

    await expect(api.post('/accounts')).rejects.toThrow('Already taken');
  });

  it('has something to say when the answer is not JSON', async () => {
    answerWith({ ok: false, status: 502, json: async () => JSON.parse('<html>') });

    await expect(api.get('/jobs')).rejects.toThrow('Something went wrong. Please try again.');
  });

  it('says so when the server cannot be reached', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(api.get('/jobs')).rejects.toThrow("Can't reach the server");
  });

  it('sends forms as they are and everything else as JSON', async () => {
    const fetch = answerWith({ ok: true, status: 200, json: async () => ({}) });
    const form = new FormData();

    await api.post('/accounts', form);
    await api.patch('/jobs/1', { salary: 5 });

    expect(fetch.mock.calls[0]).toEqual(['/api/accounts', { method: 'POST', body: form }]);
    expect(fetch.mock.calls[1][1].body).toBe('{"salary":5}');
  });
});

describe('getPage', () => {
  const list = [1, 2, 3, 4, 5];

  it('cuts a list into pages', () => {
    expect(getPage(list, 1, 2)).toEqual({ currentPage: 1, totalPages: 3, items: [3, 4] });
    expect(getPage([], 0, 2)).toEqual({ currentPage: 0, totalPages: 1, items: [] });
  });

  it.each([
    [9, 2],
    [-1, 0],
    [NaN, 0],
  ])('goes to the nearest page when there is no page %s', (page, expected) => {
    expect(getPage(list, page, 2).currentPage).toBe(expected);
  });
});

describe('Salaries', () => {
  it('are shown without cents', () => {
    expect(formatSalary(92000)).toBe('$92,000');
  });

  it('are placed on the bar from left to right', () => {
    const percents = [1, 30000, 50000, 90000, 200000, 900000].map(
      (salary) => getSalaryLevel(salary).percent,
    );

    expect(percents).toEqual([...percents].sort((a, b) => a - b));
    expect(percents[0]).toBeCloseTo(0, 1);
    expect(percents.at(-1)).toBe(100);
  });
});
