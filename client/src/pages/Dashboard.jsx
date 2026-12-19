import { useEffect, useState } from 'react';
import { ArrowRight, BriefcaseBusiness, CalendarDays, CircleCheck, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import ApplicationTable from '../components/ApplicationTable';
import StatCard from '../components/StatCard';
import DashboardLayout from '../layouts/DashboardLayout';
import api, { getApiError } from '../services/api';

const statusGroups = [
  { label: 'Applied', color: 'applied' },
  { label: 'Interviews', color: 'interviews' },
  { label: 'Selected', color: 'selected' },
  { label: 'Rejected', color: 'rejected' },
];

export default function Dashboard() {
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    api.get('/applications', { params: { sort: 'newest' } })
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
  }, [refreshKey]);

  const total = applications.length;
  const countFor = (status) => applications.filter((application) => application.status === status).length;
  const recentApplications = [...applications]
    .sort((a, b) => new Date(b.applicationDate) - new Date(a.applicationDate))
    .slice(0, 5);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcomingInterviews = applications.filter((application) => (
    application.interviewDate
      && new Date(`${String(application.interviewDate).slice(0, 10)}T00:00:00`) >= today
  )).length;

  return (
    <DashboardLayout title="Dashboard">
      <section className="welcome-row">
        <div>
          <p className="eyebrow">YOUR OVERVIEW</p>
          <h2>Make your next move count.</h2>
          <p>A clear view of where every opportunity stands.</p>
        </div>
        <Link className="button button-primary" to="/applications/new">
          <span>Add application</span><ArrowRight size={17} aria-hidden="true" />
        </Link>
      </section>

      {error && <p className="form-error" role="alert">{error} <button className="text-button" type="button" onClick={() => { setError(''); setIsLoading(true); setRefreshKey((key) => key + 1); }}>Try again</button></p>}
      <section className="stats-grid" aria-label="Application statistics" aria-busy={isLoading}>
        <StatCard label="Total applications" value={isLoading ? '…' : total} detail="Opportunities in your tracker" icon={BriefcaseBusiness} tone="blue" />
        <StatCard label="In interviews" value={isLoading ? '…' : countFor('Interviews')} detail="Moving through the process" icon={Send} tone="violet" />
        <StatCard label="Offers & selections" value={isLoading ? '…' : countFor('Selected')} detail="Good things are happening" icon={CircleCheck} tone="green" />
        <StatCard label="Upcoming interviews" value={isLoading ? '…' : upcomingInterviews} detail="On your calendar" icon={CalendarDays} tone="amber" />
      </section>

      <section className="dashboard-grid">
        <article className="panel recent-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">LATEST ACTIVITY</p>
              <h2>Recent applications</h2>
            </div>
            <Link className="text-link" to="/applications">View all <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          {isLoading ? <p className="table-empty" aria-live="polite">Loading applications…</p> : (
            <ApplicationTable applications={recentApplications} compact />
          )}
        </article>

        <article className="panel status-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">THE BIG PICTURE</p>
              <h2>Status overview</h2>
            </div>
          </div>
          <div className="status-overview" aria-busy={isLoading}>
            {statusGroups.map(({ label, color }) => {
              const count = countFor(label);
              const percentage = total ? Math.round((count / total) * 100) : 0;
              return (
                <div className="status-overview-item" key={label}>
                  <div className="status-overview-label">
                    <span><i className={`status-dot status-dot-${color}`} />{label}</span>
                    <strong>{isLoading ? '…' : count}</strong>
                  </div>
                  <div className="progress-track" role="progressbar" aria-label={`${label} applications`} aria-valuenow={percentage} aria-valuemin="0" aria-valuemax="100">
                    <span className={`progress-fill progress-${color}`} style={{ width: `${percentage}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <Link className="status-panel-link" to="/applications">Manage applications <ArrowRight size={16} aria-hidden="true" /></Link>
        </article>
      </section>
    </DashboardLayout>
  );
}
