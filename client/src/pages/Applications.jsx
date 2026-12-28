import { Link } from 'react-router-dom';

import Notice from '../components/Notice';
import useApi from '../useApi';
import { formatDate } from '../utils/format';
import { JOB_TYPES } from '../utils/jobs';

export default function Applications() {
  const { data: applications, error, isLoading } = useApi('/applications/mine');

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-5">My Applications</h1>
      {isLoading && <Notice title="Loading your applications…" />}
      {error && <Notice title={error} />}
      {applications?.length === 0 && (
        <Notice title="No applications yet">
          <Link to="/" className="underline">
            Look through the job board
          </Link>{' '}
          and the jobs you apply to will show up here.
        </Notice>
      )}
      <ul className="flex flex-col gap-3">
        {applications?.map(({ _id, job, status, createdAt }) => (
          <li
            key={_id}
            className="panel flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-5"
          >
            <div>
              <h2 className="text-lg">
                <strong>{job.title}</strong> at {job.company}
              </h2>
              <p>
                {job.location} · {JOB_TYPES[job.jobType].label}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <span>Applied {formatDate(createdAt)}</span>
              <span className={`tag capitalize status-${status}`}>{status}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
