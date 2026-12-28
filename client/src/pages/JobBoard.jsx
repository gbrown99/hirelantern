import { Plus, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import FilterBlock from '../components/FilterBlock';
import JobCard from '../components/JobCard';
import JobForm from '../components/JobForm';
import Notice from '../components/Notice';
import Paginator from '../components/Paginator';
import { useSession } from '../session';
import useApi from '../useApi';
import { getPage, removeItem, replaceItem } from '../utils/lists';

const PAGE_SIZE = 8;

// The filters and the page are kept in the address, so a search can be shared and the
// back button works.
export default function JobBoard() {
  const { user } = useSession();
  const [searchParams, setSearchParams] = useSearchParams();
  const { page = 1, ...filters } = Object.fromEntries(searchParams);
  const query = new URLSearchParams(filters).toString();

  const { data: jobs, error, isLoading, setData: setJobs } = useApi(`/jobs?${query}`);
  const { data: applications, setData: setApplications } = useApi(
    user ? '/applications/mine' : null,
  );
  const [jobInForm, setJobInForm] = useState(null); // a job, 'new' or null
  const [showFilters, setShowFilters] = useState(false);

  const appliedIds = new Set(applications?.map((application) => application.job._id));
  const { currentPage, totalPages, items } = getPage(jobs ?? [], page - 1, PAGE_SIZE);

  function search(newFilters) {
    setSearchParams(newFilters);
    setShowFilters(false);
  }

  function goToPage(newPage) {
    setSearchParams({ ...filters, page: newPage + 1 });
    window.scrollTo({ top: 0 });
  }

  function handleAppliedChange(job, isApplied) {
    setApplications((old) =>
      isApplied ? [...old, { job }] : old.filter((application) => application.job._id !== job._id),
    );
  }

  function handleSaved(job) {
    setJobs((old) => {
      if (!job.isActive) return removeItem(old, job._id);
      return jobInForm === 'new' ? [job, ...old] : replaceItem(old, job);
    });
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[18rem_1fr]">
      <h1 className="sr-only">Job board</h1>
      <div className="lg:sticky lg:top-4">
        <button
          type="button"
          className="btn w-full lg:hidden"
          aria-expanded={showFilters}
          onClick={() => setShowFilters(!showFilters)}
        >
          <SlidersHorizontal size={18} aria-hidden /> {showFilters ? 'Hide' : 'Show'} filters
        </button>
        <div className={`${showFilters ? 'mt-3' : 'max-lg:hidden'}`}>
          {/* The key starts the form over when the back button changes the filters. */}
          <FilterBlock key={query} filters={filters} onSearch={search} />
        </div>
      </div>

      <section aria-label="Jobs" className="panel">
        <div className="mb-3 flex items-center justify-between gap-4 pl-1">
          <p role="status" className="font-bold">
            {jobs && (jobs.length === 1 ? '1 job' : `${jobs.length} jobs`)}
          </p>
          {user && (
            <button type="button" className="btn" onClick={() => setJobInForm('new')}>
              <Plus size={18} aria-hidden /> Create Listing
            </button>
          )}
        </div>
        <div className="panel-body">
          {isLoading && <Notice title="Loading jobs…" />}
          {error && <Notice title={error} />}
          {jobs?.length === 0 && (
            <Notice title="No jobs match that search">Try fewer filters or another word.</Notice>
          )}
          {items.map((job) => (
            <JobCard
              key={job._id}
              job={job}
              isApplied={appliedIds.has(job._id)}
              onAppliedChange={handleAppliedChange}
              onEdit={setJobInForm}
            />
          ))}
        </div>
        <Paginator currentPage={currentPage} totalPages={totalPages} onPageChange={goToPage} />
      </section>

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
