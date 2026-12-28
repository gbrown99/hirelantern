import { useState } from 'react';

import { formatSalary } from '../utils/format';
import { INDUSTRIES, JOB_TYPES } from '../utils/jobs';

const SORTS = {
  'date-desc': 'Newest first',
  'date-asc': 'Oldest first',
  'title-asc': 'Title, A to Z',
  'title-desc': 'Title, Z to A',
  'industry-asc': 'Industry, A to Z',
  'industry-desc': 'Industry, Z to A',
};

// The search form. onSearch gets only the filters that were filled in.
export default function FilterBlock({ filters, onSearch }) {
  const [minSalary, setMinSalary] = useState(filters.minSalary ?? 0);

  function handleSubmit(event) {
    event.preventDefault();
    const filled = [...new FormData(event.currentTarget)].filter(
      ([name, value]) => value && value !== '0' && !(name === 'sort' && value === 'date-desc'),
    );
    onSearch(Object.fromEntries(filled));
  }

  return (
    <form onSubmit={handleSubmit} className="panel flex flex-col gap-5 p-4">
      <div className="field">
        <label htmlFor="filter-text">Search</label>
        <input
          id="filter-text"
          name="q"
          type="search"
          placeholder="Title, company or keyword"
          defaultValue={filters.q}
        />
      </div>
      <div className="field">
        <label htmlFor="filter-sort">Sort by</label>
        <select id="filter-sort" name="sort" defaultValue={filters.sort}>
          {Object.entries(SORTS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="filter-type">Job type</label>
        <select id="filter-type" name="jobType" defaultValue={filters.jobType}>
          <option value="">All</option>
          {Object.entries(JOB_TYPES).map(([value, { label }]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="filter-industry">Industry</label>
        <select id="filter-industry" name="industry" defaultValue={filters.industry}>
          <option value="">All</option>
          {Object.keys(INDUSTRIES).map((industry) => (
            <option key={industry}>{industry}</option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="filter-salary" className="font-bold">
          Minimum salary: {formatSalary(minSalary)}
        </label>
        <input
          id="filter-salary"
          name="minSalary"
          type="range"
          min={0}
          max={120000}
          step={5000}
          className="w-full accent-secondary"
          value={minSalary}
          onChange={(event) => setMinSalary(event.target.value)}
        />
      </div>
      <div className="flex gap-2">
        <button type="submit" className="btn flex-1">
          Search
        </button>
        <button type="button" className="tab" onClick={() => onSearch({})}>
          Clear
        </button>
      </div>
    </form>
  );
}
