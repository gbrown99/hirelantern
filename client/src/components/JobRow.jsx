import { Pencil, Trash2 } from 'lucide-react';

import { formatDate, formatSalary } from '../utils/format';
import { JOB_TYPES } from '../utils/jobs';

export default function JobRow({ job, onEdit, onDelete }) {
  return (
    <li className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-neutral-600 p-3 last:border-0">
      <div className="min-w-0 flex-1 basis-56">
        <p className="font-bold">
          {job.title}
          {!job.isActive && <span className="tag ml-2 bg-neutral-600 font-normal">Hidden</span>}
        </p>
        <p className="text-sm text-neutral-300">
          {job.company} · {job.location}
        </p>
      </div>
      <p className="w-44 text-sm text-neutral-300">
        {JOB_TYPES[job.jobType].label}, {formatSalary(job.salary)}
        <br />
        {formatDate(job.createdAt)}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          className="icon-btn size-8"
          aria-label={`Edit ${job.title}`}
          onClick={() => onEdit(job)}
        >
          <Pencil size={16} aria-hidden />
        </button>
        <button
          type="button"
          className="icon-btn size-8"
          aria-label={`Delete ${job.title}`}
          onClick={() => onDelete(job)}
        >
          <Trash2 size={16} aria-hidden />
        </button>
      </div>
    </li>
  );
}
