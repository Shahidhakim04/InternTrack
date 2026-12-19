import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin, Trash2 } from 'lucide-react';
import StatusBadge from './StatusBadge';

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}

export default function ApplicationTable({
  applications = [],
  compact = false,
  onStatusChange,
  onDelete,
  busyApplicationId,
}) {
  if (!applications.length) {
    return (
      <div className="table-empty">
        <p>No applications yet</p>
        <span>Add your first opportunity to start tracking your progress.</span>
      </div>
    );
  }

  return (
    <div className="table-scroll">
      <table className={`application-table${compact ? ' application-table-compact' : ''}`}>
        <thead>
          <tr>
            <th scope="col">Company &amp; role</th>
            <th scope="col">Applied</th>
            <th scope="col">Status</th>
            {!compact && <th scope="col">Location</th>}
            <th scope="col"><span className="visually-hidden">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {applications.map((application) => (
            <tr key={application._id || application.id}>
              <td>
                <div className="table-company">{application.companyName}</div>
                <div className="table-role">{application.jobRole}</div>
              </td>
              <td className="table-date">{formatDate(application.applicationDate)}</td>
              <td>
                {onStatusChange ? (
                  <select
                    className="table-status-select"
                    aria-label={`Update ${application.companyName} status`}
                    value={application.status}
                    disabled={busyApplicationId === application._id}
                    onChange={(event) => onStatusChange(application, event.target.value)}
                  >
                    <option>Applied</option>
                    <option>Interviews</option>
                    <option>Selected</option>
                    <option>Rejected</option>
                  </select>
                ) : <StatusBadge status={application.status} />}
              </td>
              {!compact && (
                <td className="table-location">
                  {application.location ? <><MapPin size={14} aria-hidden="true" />{application.location}</> : '—'}
                </td>
              )}
              <td className="table-action">
                <Link
                  className="icon-button"
                  to={`/applications/${application._id || application.id}/edit`}
                  aria-label={`Edit ${application.companyName} application`}
                  title="Edit application"
                >
                  <ArrowUpRight size={17} aria-hidden="true" />
                </Link>
                {onDelete && (
                  <button
                    className="icon-button"
                    type="button"
                    aria-label={`Delete ${application.companyName} application`}
                    title="Delete application"
                    disabled={busyApplicationId === application._id}
                    onClick={() => onDelete(application)}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
