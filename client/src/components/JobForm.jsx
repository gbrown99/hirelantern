import api from '../api';
import { INDUSTRIES, JOB_TYPES } from '../utils/jobs';
import Form from './Form';
import Modal from './Modal';

// Posts a new job, or changes one when `job` is given. onSaved gets the saved job.
export default function JobForm({ job, onClose, onSaved }) {
  async function save(fields) {
    const values = Object.fromEntries(fields);
    // Unticked checkboxes aren't sent with a form.
    values.isActive = fields.has('isActive');
    const saved = job
      ? await api.patch(`/jobs/${job._id}`, values)
      : await api.post('/jobs', values);
    onSaved(saved);
    onClose();
  }

  return (
    <Modal title={job ? 'Edit Listing' : 'New Listing'} onClose={onClose}>
      <Form onSubmit={save} submitLabel={job ? 'Save Changes' : 'Post Job'}>
        <div className="field">
          <label htmlFor="job-title">Title</label>
          <input
            id="job-title"
            name="title"
            defaultValue={job?.title}
            minLength={3}
            maxLength={100}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="job-company">Company</label>
          <input
            id="job-company"
            name="company"
            defaultValue={job?.company}
            minLength={2}
            maxLength={100}
            required
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="job-type">Job type</label>
            <select id="job-type" name="jobType" defaultValue={job?.jobType} required>
              {Object.entries(JOB_TYPES).map(([value, { label }]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="job-industry">Industry</label>
            <select id="job-industry" name="industry" defaultValue={job?.industry ?? ''} required>
              <option value="" disabled>
                Choose one
              </option>
              {Object.keys(INDUSTRIES).map((industry) => (
                <option key={industry}>{industry}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="job-salary">Salary, in dollars a year</label>
            <input
              id="job-salary"
              name="salary"
              type="number"
              min={1}
              defaultValue={job?.salary}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="job-location">Location</label>
            <input
              id="job-location"
              name="location"
              defaultValue={job?.location}
              maxLength={100}
              required
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor="job-description">Description</label>
          <textarea
            id="job-description"
            name="description"
            rows={5}
            defaultValue={job?.description}
            minLength={10}
            maxLength={5000}
            required
          />
        </div>
        <label className="flex items-center gap-2 font-bold">
          <input
            name="isActive"
            type="checkbox"
            className="size-5 accent-secondary"
            defaultChecked={job?.isActive ?? true}
          />
          Show it on the job board
        </label>
      </Form>
    </Modal>
  );
}
