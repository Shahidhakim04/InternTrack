import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ApplicationForm from '../components/ApplicationForm';
import DashboardLayout from '../layouts/DashboardLayout';
import api, { getApiError } from '../services/api';

function formValues(application) {
  if (!application) return undefined;
  return {
    ...application,
    applicationDate: String(application.applicationDate || '').slice(0, 10),
    interviewDate: application.interviewDate ? String(application.interviewDate).slice(0, 10) : '',
  };
}

export default function ApplicationEditor() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const [existing, setExisting] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(applicationId));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!applicationId) return undefined;

    let active = true;
    api.get(`/applications/${applicationId}`)
      .then((response) => {
        if (active) setExisting(response.data.data.application);
      })
      .catch((requestError) => {
        if (active) setError(getApiError(requestError));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applicationId]);

  async function saveApplication(values) {
    setError('');
    setIsSubmitting(true);
    try {
      if (existing) {
        await api.put(`/applications/${applicationId}`, values);
      } else {
        await api.post('/applications', values);
      }
      navigate('/applications', {
        state: { success: existing ? 'Application updated.' : 'Application created.' },
      });
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setIsSubmitting(false);
    }
  }

  const title = existing ? 'Edit application' : 'Add application';

  return (
    <DashboardLayout title={title}>
      <section className="page-intro-row editor-intro">
        <div>
          <p className="eyebrow">{existing ? 'KEEP IT UP TO DATE' : 'A NEW OPPORTUNITY'}</p>
          <h2>{existing ? 'Update your application.' : 'Add an opportunity.'}</h2>
          <p>Capture the details now, so the next step is easier later.</p>
        </div>
        <Link className="text-link" to="/applications">Back to applications</Link>
      </section>
      {isLoading ? (
        <section className="panel not-found-panel" aria-live="polite">Loading application…</section>
      ) : error && applicationId && !existing ? (
        <section className="panel not-found-panel">
          <h2>Application unavailable</h2>
          <p className="form-error" role="alert">{error}</p>
          <Link className="button button-primary" to="/applications">Return to applications</Link>
        </section>
      ) : (
        <section className="panel editor-panel">
          <div className="panel-heading editor-panel-heading">
            <div>
              <p className="eyebrow">APPLICATION DETAILS</p>
              <h2>{existing ? 'Make an update' : 'Start tracking'}</h2>
            </div>
            <span className="required-note"><span className="required-mark">*</span> Required</span>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <ApplicationForm
            key={existing?._id || 'new'}
            initialValues={formValues(existing)}
            onSubmit={saveApplication}
            onCancel={() => navigate('/applications')}
            submitLabel={isSubmitting ? 'Saving…' : (existing ? 'Save changes' : 'Add application')}
            isSubmitting={isSubmitting}
          />
        </section>
      )}
    </DashboardLayout>
  );
}
