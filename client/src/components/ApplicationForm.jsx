import { useState } from 'react';

const emptyApplication = {
  companyName: '',
  jobRole: '',
  location: '',
  applicationDate: '',
  jobType: 'Full-time',
  status: 'Applied',
  interviewDate: '',
  jobLink: '',
  notes: '',
};

export default function ApplicationForm({
  initialValues = emptyApplication,
  onSubmit,
  onCancel,
  submitLabel = 'Save application',
  isSubmitting = false,
}) {
  const [values, setValues] = useState(() => ({ ...emptyApplication, ...initialValues }));

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({
      ...values,
      interviewDate: values.interviewDate || null,
      jobLink: values.jobLink.trim(),
      notes: values.notes.trim(),
    });
  }

  return (
    <form className="application-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <label className="form-field">
          <span>Company <span className="required-mark">*</span></span>
          <input name="companyName" value={values.companyName} onChange={updateField} required maxLength={100} autoComplete="organization" />
        </label>
        <label className="form-field">
          <span>Job title <span className="required-mark">*</span></span>
          <input name="jobRole" value={values.jobRole} onChange={updateField} required maxLength={120} />
        </label>
        <label className="form-field">
          <span>Location</span>
          <input name="location" value={values.location} onChange={updateField} maxLength={120} placeholder="e.g. Remote or New York, NY" />
        </label>
        <label className="form-field">
          <span>Application date <span className="required-mark">*</span></span>
          <input type="date" name="applicationDate" value={values.applicationDate} onChange={updateField} required />
        </label>
        <label className="form-field">
          <span>Job type</span>
          <select name="jobType" value={values.jobType} onChange={updateField}>
            <option>Full-time</option>
            <option>Part-time</option>
            <option>Contract</option>
            <option>Remote</option>
          </select>
        </label>
        <label className="form-field">
          <span>Status</span>
          <select name="status" value={values.status} onChange={updateField}>
            <option>Applied</option>
            <option>Interviews</option>
            <option>Selected</option>
            <option>Rejected</option>
          </select>
        </label>
        <label className="form-field">
          <span>Interview date</span>
          <input type="date" name="interviewDate" value={values.interviewDate || ''} onChange={updateField} />
        </label>
        <label className="form-field">
          <span>Job posting URL</span>
          <input type="url" name="jobLink" value={values.jobLink} onChange={updateField} placeholder="https://example.com/role" />
        </label>
        <label className="form-field form-field-wide">
          <span>Notes</span>
          <textarea name="notes" value={values.notes} onChange={updateField} rows="4" maxLength={1000} placeholder="Add reminders or details about this opportunity..." />
        </label>
      </div>
      <div className="form-actions">
        {onCancel && <button className="button button-quiet" type="button" onClick={onCancel}>Cancel</button>}
        <button className="button button-primary" type="submit" disabled={isSubmitting}>{submitLabel}</button>
      </div>
    </form>
  );
}
