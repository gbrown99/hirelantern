import { useState } from 'react';
import { Link } from 'react-router-dom';

import api from '../api';
import useApi from '../useApi';
import { formatDate, profilePath } from '../utils/format';
import { replaceItem } from '../utils/lists';

// Everyone who applied for one of your jobs. The list loads the first time it's opened.
export default function Applicants({ jobId }) {
  const [wasOpened, setWasOpened] = useState(false);
  const {
    data: applications,
    error,
    isLoading,
    setData: setApplications,
  } = useApi(wasOpened ? `/applications/job/${jobId}` : null);
  const [problem, setProblem] = useState('');

  async function decide(application, status) {
    try {
      const changed = await api.patch(`/applications/${application._id}`, { status });
      setApplications((old) => replaceItem(old, changed));
      setProblem('');
    } catch (err) {
      setProblem(err.message);
    }
  }

  return (
    <details className="mt-3" onToggle={() => setWasOpened(true)}>
      <summary className="w-fit cursor-pointer font-bold">Applicants</summary>
      <div className="panel-body mt-2 px-4">
        {isLoading && <p className="py-4">Loading…</p>}
        {(error || problem) && (
          <p role="alert" className="py-4 text-red-300">
            {error || problem}
          </p>
        )}
        {applications?.length === 0 && <p className="py-4">Nobody has applied yet.</p>}
        <ul>
          {applications?.map((application) => {
            const { _id, user, status, createdAt } = application;
            return (
              <li
                key={_id}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-neutral-600 py-3 last:border-0"
              >
                <div className="mr-auto">
                  <Link to={profilePath(user.username)} className="font-bold underline">
                    {user.username}
                  </Link>
                  <p className="text-sm text-neutral-300">
                    {user.email} · applied {formatDate(createdAt)}
                  </p>
                </div>
                <span className={`tag capitalize status-${status}`}>{status}</span>
                {status === 'pending' ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="btn btn-small btn-green"
                      onClick={() => decide(application, 'accepted')}
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      className="btn btn-small btn-red"
                      onClick={() => decide(application, 'rejected')}
                    >
                      Reject
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn btn-small btn-gray"
                    onClick={() => decide(application, 'pending')}
                  >
                    Undo
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </details>
  );
}
