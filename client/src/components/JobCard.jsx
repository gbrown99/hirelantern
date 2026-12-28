import { Flag, MapPin, Pencil, Star } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import api from '../api';
import { useSession } from '../session';
import { formatDate, formatSalary, photoUrl, profilePath } from '../utils/format';
import { getIndustryColor, getSalaryLevel, JOB_TYPES, SALARY_GRADIENT } from '../utils/jobs';
import CreateTicket from './CreateTicket';

export default function JobCard({ job, isApplied, onAppliedChange, onEdit }) {
  const { user, openSignIn } = useSession();
  const [error, setError] = useState('');
  const [isReporting, setIsReporting] = useState(false);

  const poster = job.createdBy;
  const isOwner = user?.id === poster._id;
  const jobType = JOB_TYPES[job.jobType];
  const salary = getSalaryLevel(job.salary);

  async function toggleApplication() {
    if (!user) {
      openSignIn();
      return;
    }
    try {
      if (isApplied) await api.delete(`/applications/${job._id}`);
      else await api.post('/applications', { jobId: job._id });
      onAppliedChange(job, !isApplied);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <article className="border-b border-neutral-600 p-4 last:border-0">
      <div className="flex flex-wrap items-start gap-4">
        <Link to={profilePath(poster.username)} className="shrink-0 text-center text-sm">
          <img
            src={photoUrl(poster.username, isOwner ? user.photoVersion : 0)}
            alt={`Posted by ${poster.username}`}
            className="size-14 rounded-lg object-cover"
          />
          {poster.rating > 0 && (
            <span className="mt-1 flex items-center justify-center gap-1 text-neutral-300">
              <Star size={14} aria-hidden className="text-yellow-400" fill="currentColor" />
              {poster.rating.toFixed(1)}
            </span>
          )}
        </Link>

        <div className="min-w-0 flex-1 basis-64">
          <h2 className="text-lg font-bold">{job.title}</h2>
          <p className="flex flex-wrap items-center gap-x-3 text-neutral-300">
            {job.company}
            <span className="flex items-center gap-1">
              <MapPin size={15} aria-hidden /> {job.location}
            </span>
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="tag text-black" style={{ backgroundColor: jobType.color }}>
              {jobType.label}
            </span>
            <span className="tag" style={{ backgroundColor: getIndustryColor(job.industry) }}>
              {job.industry}
            </span>
            <span className="ml-1 font-bold" style={{ color: salary.color }}>
              {formatSalary(job.salary)}
            </span>
            <span
              aria-hidden
              className="relative h-1 w-20 rounded-sm"
              style={{ backgroundImage: SALARY_GRADIENT }}
            >
              <span
                className="absolute -top-1 h-3 w-0.5 bg-white"
                style={{ left: `${salary.percent}%` }}
              />
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {user && !isOwner && (
            <button
              type="button"
              className="icon-btn"
              aria-label={`Report ${job.title}`}
              title="Report this job"
              onClick={() => setIsReporting(true)}
            >
              <Flag size={18} aria-hidden />
            </button>
          )}
          {(isOwner || user?.isAdmin) && (
            <button type="button" className="btn btn-gray" onClick={() => onEdit(job)}>
              <Pencil size={18} aria-hidden /> Edit
            </button>
          )}
          {!isOwner && (
            <button
              type="button"
              className={`btn ${isApplied ? 'btn-red' : 'btn-green'}`}
              onClick={toggleApplication}
            >
              {isApplied ? 'Withdraw' : 'Apply'}
            </button>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-red-300">
          {error}
        </p>
      )}
      <details className="mt-3">
        <summary className="w-fit cursor-pointer text-sm text-primary">Details</summary>
        <p className="mt-2 whitespace-pre-wrap text-neutral-200">{job.description}</p>
        <p className="mt-2 text-sm text-neutral-400">
          Posted by {poster.username} on {formatDate(job.createdAt)}
        </p>
      </details>

      {isReporting && (
        <CreateTicket
          subject={`Report: ${job.title} at ${job.company}`}
          onClose={() => setIsReporting(false)}
        />
      )}
    </article>
  );
}
