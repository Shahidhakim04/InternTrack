const statusNames = {
  applied: 'Applied',
  interview: 'Interview',
  interviews: 'Interviews',
  selected: 'Selected',
  rejected: 'Rejected',
  offer: 'Offer',
};

export default function StatusBadge({ status }) {
  const key = String(status || 'applied').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const label = statusNames[key] || String(status || 'Applied');

  return <span className={`status-badge status-${key}`}>{label}</span>;
}
