import { useEffect, useState } from 'react';
import { ArrowDownWideNarrow, Plus } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import ApplicationTable from '../components/ApplicationTable';
import SearchBar from '../components/SearchBar';
import DashboardLayout from '../layouts/DashboardLayout';
import api, { getApiError } from '../services/api';

export default function Applications() {
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All statuses');
  const [sort, setSort] = useState('newest');
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.success || '');
  const [refreshKey, setRefreshKey] = useState(0);
  const [busyApplicationId, setBusyApplicationId] = useState('');
  useEffect(() => {
    let active = true;
    const params = { search: query.trim(), sort };
    if (status !== 'All statuses') params.status = status;

    api.get('/applications', { params })
      .then((response) => {
        if (active) setApplications(response.data.data.applications);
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
  }, [query, status, sort, refreshKey]);

  function changeFilter(update) {
    setError('');
    setIsLoading(true);
    update();
  }

  async function updateStatus(application, nextStatus) {
    setBusyApplicationId(application._id);
    setError('');
    setSuccess('');
    try {
      const response = await api.put(`/applications/${application._id}`, { status: nextStatus });
      setApplications((current) => current.map((item) => (
        item._id === application._id ? response.data.data.application : item
      )));
      setSuccess('Application status updated.');
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setBusyApplicationId('');
    }
  }

  async function deleteApplication(application) {
    if (!window.confirm(`Delete the application for ${application.companyName}?`)) return;
    setBusyApplicationId(application._id);
    setError('');
    setSuccess('');
    try {
      await api.delete(`/applications/${application._id}`);
      setApplications((current) => current.filter((item) => item._id !== application._id));
      setSuccess('Application deleted.');
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setBusyApplicationId('');
    }
  }

  const clearFilters = () => changeFilter(() => {
    setQuery('');
    setStatus('All statuses');
  });

  return (
    <DashboardLayout title="Applications">
      <section className="page-intro-row">
        <div>
          <p className="eyebrow">YOUR OPPORTUNITIES</p>
          <h2>Every application, in one place.</h2>
          <p>Search, sort, and keep each next step close at hand.</p>
        </div>
        <Link className="button button-primary" to="/applications/new"><Plus size={18} aria-hidden="true" />Add application</Link>
      </section>
      <section className="panel applications-panel">
        <div className="applications-toolbar">
          <SearchBar value={query} onChange={(value) => changeFilter(() => setQuery(value))} />
          <div className="filter-field">
            <label className="visually-hidden" htmlFor="status-filter">Filter by status</label>
            <select id="status-filter" value={status} onChange={(event) => changeFilter(() => setStatus(event.target.value))}>
              <option>All statuses</option>
              <option>Applied</option>
              <option>Interviews</option>
              <option>Selected</option>
              <option>Rejected</option>
            </select>
          </div>
          <div className="filter-field sort-field">
            <ArrowDownWideNarrow size={16} aria-hidden="true" />
            <label className="visually-hidden" htmlFor="sort-applications">Sort applications</label>
            <select id="sort-applications" value={sort} onChange={(event) => changeFilter(() => setSort(event.target.value))}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="company">Company A–Z</option>
            </select>
          </div>
        </div>
        {error && <p className="form-error" role="alert">{error} <button className="text-button" type="button" onClick={() => { setError(''); setIsLoading(true); setRefreshKey((key) => key + 1); }}>Try again</button></p>}
        {success && <p className="success-message" role="status">{success}</p>}
        <div className="results-caption">
          <span>{isLoading ? 'Loading applications…' : `${applications.length} ${applications.length === 1 ? 'application' : 'applications'}`}</span>
          {(query || status !== 'All statuses') && (
            <button className="text-button" type="button" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
        {isLoading ? <p className="table-empty" aria-live="polite">Loading applications…</p> : (
          <ApplicationTable
            applications={applications}
            onStatusChange={updateStatus}
            onDelete={deleteApplication}
            busyApplicationId={busyApplicationId}
          />
        )}
      </section>
    </DashboardLayout>
  );
}
