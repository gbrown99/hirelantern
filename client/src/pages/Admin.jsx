import { useState } from 'react';

import api from '../api';
import AdminCharts from '../components/AdminCharts';
import AdminList from '../components/AdminList';
import AdminTickets from '../components/AdminTickets';
import JobForm from '../components/JobForm';
import JobRow from '../components/JobRow';
import Notice from '../components/Notice';
import ReportsPanel from '../components/ReportsPanel';
import UserRow from '../components/UserRow';
import useApi from '../useApi';
import { removeItem, replaceItem } from '../utils/lists';

const TABS = { users: 'Users', jobs: 'Jobs', reports: 'Reports' };

export default function Admin() {
  const users = useApi('/users');
  const jobs = useApi('/jobs/all');
  const tickets = useApi('/tickets');
  const [tab, setTab] = useState('users');
  const [jobInForm, setJobInForm] = useState(null); // a job, 'new' or null
  const [problem, setProblem] = useState('');

  const error = users.error || jobs.error || tickets.error;
  if (error) return <Notice title={error} />;
  if (users.isLoading || jobs.isLoading || tickets.isLoading) return <Notice title="Loading…" />;

  // Runs a change and says so if it didn't work.
  async function attempt(change) {
    try {
      await change();
      setProblem('');
    } catch (err) {
      setProblem(err.message);
    }
  }

  const changeUser = (user, changes) =>
    attempt(async () => {
      const changed = await api.patch(`/users/${user._id}`, changes);
      users.setData((old) => replaceItem(old, changed));
    });

  const changeTicket = (ticket, changes) =>
    attempt(async () => {
      const changed = await api.patch(`/tickets/${ticket._id}`, changes);
      tickets.setData((old) => replaceItem(old, changed));
    });

  function deleteUser(user) {
    const question = `Delete ${user.username}, along with their listings, applications and comments?`;
    if (!window.confirm(question)) return;
    attempt(async () => {
      await api.delete(`/users/${user._id}`);
      users.setData((old) => removeItem(old, user._id));
      jobs.setData((old) => old.filter((job) => job.createdBy._id !== user._id));
      tickets.setData((old) => old.filter((ticket) => ticket.createdBy._id !== user._id));
    });
  }

  function deleteJob(job) {
    if (!window.confirm(`Delete "${job.title}" and every application for it?`)) return;
    attempt(async () => {
      await api.delete(`/jobs/${job._id}`);
      jobs.setData((old) => removeItem(old, job._id));
    });
  }

  function deleteTicket(ticket) {
    if (!window.confirm(`Delete ticket ${ticket.ticketId}?`)) return;
    attempt(async () => {
      await api.delete(`/tickets/${ticket._id}`);
      tickets.setData((old) => removeItem(old, ticket._id));
    });
  }

  function handleSaved(job) {
    jobs.setData((old) => (jobInForm === 'new' ? [job, ...old] : replaceItem(old, job)));
  }

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[1fr_24rem]">
      <h1 className="sr-only">Dashboard</h1>
      <div className="flex min-w-0 flex-col gap-4">
        {problem && (
          <p role="alert" className="rounded-lg bg-red-900 px-4 py-3 text-red-50">
            {problem}
          </p>
        )}
        <AdminCharts users={users.data} jobs={jobs.data} tickets={tickets.data} />

        <section className="panel" aria-label="Manage">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {Object.entries(TABS).map(([name, label]) => (
              <button
                key={name}
                type="button"
                className="tab"
                aria-pressed={tab === name}
                onClick={() => setTab(name)}
              >
                {label}
              </button>
            ))}
            {tab === 'jobs' && (
              <button
                type="button"
                className="btn btn-small ml-auto"
                onClick={() => setJobInForm('new')}
              >
                Create Listing
              </button>
            )}
          </div>

          {tab === 'users' && (
            <AdminList
              key="users"
              label="Search users"
              items={users.data}
              matches={(user, text) =>
                `${user.username} ${user.email}`.toLowerCase().includes(text)
              }
              renderItem={(user) => (
                <UserRow key={user._id} user={user} onChange={changeUser} onDelete={deleteUser} />
              )}
            />
          )}
          {tab === 'jobs' && (
            <AdminList
              key="jobs"
              label="Search jobs"
              items={jobs.data}
              matches={(job, text) => `${job.title} ${job.company}`.toLowerCase().includes(text)}
              renderItem={(job) => (
                <JobRow key={job._id} job={job} onEdit={setJobInForm} onDelete={deleteJob} />
              )}
            />
          )}
          {tab === 'reports' && <ReportsPanel />}
        </section>
      </div>

      <AdminTickets tickets={tickets.data} onChange={changeTicket} onDelete={deleteTicket} />

      {jobInForm && (
        <JobForm
          job={jobInForm === 'new' ? null : jobInForm}
          onClose={() => setJobInForm(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
