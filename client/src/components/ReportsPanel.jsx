import { useState } from 'react';

import useApi from '../useApi';
import Notice from './Notice';

const RANGES = {
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
  '90d': 'Last 90 days',
  '365d': 'Last year',
  all: 'All time',
};

// What to call each number the server sends back.
const SECTIONS = {
  users: ['Users', { total: 'All accounts', new: 'New', admin: 'Admins', disabled: 'Disabled' }],
  jobs: ['Jobs', { total: 'All listings', new: 'New', active: 'On the job board' }],
  applications: [
    'Applications',
    {
      total: 'All applications',
      new: 'New',
      pending: 'Pending',
      accepted: 'Accepted',
      rejected: 'Rejected',
    },
  ],
  comments: ['Comments', { total: 'All comments', new: 'New' }],
  tickets: ['Tickets', { total: 'All tickets', new: 'New', open: 'Open', resolved: 'Resolved' }],
};

export default function ReportsPanel() {
  const [range, setRange] = useState('30d');
  const { data: report, error, isLoading } = useApi(`/reports?range=${range}`);

  return (
    <>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="What counts as new">
        {Object.entries(RANGES).map(([value, label]) => (
          <button
            key={value}
            type="button"
            className="tab"
            aria-pressed={range === value}
            onClick={() => setRange(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="panel-body p-4">
        {isLoading && <Notice title="Loading…" />}
        {error && <Notice title={error} />}
        {report &&
          Object.entries(SECTIONS).map(([name, [title, labels]]) => (
            <section key={name} className="mb-5 last:mb-0">
              <h3 className="mb-2 font-bold text-neutral-300">{title}</h3>
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {Object.entries(labels).map(([key, label]) => (
                  <div key={key} className="rounded-xl border border-neutral-600 p-3">
                    <dt className="text-sm text-neutral-300">{label}</dt>
                    <dd className="text-2xl font-bold">{report[name][key]}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
      </div>
    </>
  );
}
