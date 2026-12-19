export default function StatCard({ label, value, detail, icon: Icon, tone = 'blue' }) {
  return (
    <article className={`stat-card stat-card-${tone}`}>
      <div className="stat-card-copy">
        <p className="stat-label">{label}</p>
        <p className="stat-value">{value}</p>
        {detail && <p className="stat-detail">{detail}</p>}
      </div>
      {Icon && (
        <span className="stat-icon" aria-hidden="true">
          <Icon size={21} />
        </span>
      )}
    </article>
  );
}
