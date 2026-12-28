import { Pencil, Plus } from 'lucide-react';
import { useState } from 'react';

import Applicants from '../components/Applicants';
import JobForm from '../components/JobForm';
import Notice from '../components/Notice';
import useApi from '../useApi';
import { formatDate, formatSalary } from '../utils/format';
import { JOB_TYPES } from '../utils/jobs';
import { replaceItem } from '../utils/lists';

export default function MyJobs() {
  const { data: jobs, error, isLoading, setData: setJobs } = useApi('/jobs/mine');
  const [jobInForm, setJobInForm] = useState(null); // a job, 'new' or null

  function handleSaved(job) {
    setJobs((old) => (jobInForm === 'new' ? [job, ...old] : replaceItem(old, job)));
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1>My Jobs</h1>
        <button type="button" className="btn btn-green" onClick={() => setJobInForm('new')}>
          <Plus size={18} aria-hidden /> Create Listing
        </button>
      </div>
      {isLoading && <Notice title="Loading your listings…" />}
      {error && <Notice title={error} />}
      {jobs?.length === 0 && (
        <Notice title="No listings yet">Post a job and the people who apply show up here.</Notice>
      )}
      <ul className="flex flex-col gap-3">
        {jobs?.map((job) => (
          <li key={job._id} className="panel p-5">
            <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
              <div>
                <h2 className="text-lg">
                  <strong>{job.title}</strong> at {job.company}
                </h2>
                <p>
                  {job.location} · {JOB_TYPES[job.jobType].label} · {formatSalary(job.salary)}
                </p>
                <p className="mt-1 text-sm">
                  Posted {formatDate(job.createdAt)}
                  {!job.isActive && ', not on the job board'}
                </p>
              </div>
              <button type="button" className="btn btn-small" onClick={() => setJobInForm(job)}>
                <Pencil size={16} aria-hidden /> Edit
              </button>
            </div>
            <Applicants jobId={job._id} />
          </li>
        ))}
      </ul>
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
