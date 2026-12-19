const STAT_ITEMS = [
  { key: 'total', label: 'Total Applied' },
  { key: 'Online Assessment', label: 'Online Assessment' },
  { key: 'Interview', label: 'Interviews' },
  { key: 'Offer', label: 'Offers' },
  { key: 'Rejected', label: 'Rejected' },
];

export default function StatsBar({ stats }) {
  return (
    <section className="stats-grid" aria-label="Application statistics">
      {STAT_ITEMS.map(({ key, label }) => {
        const value = key === 'total' ? stats.total : stats.byStatus?.[key] ?? 0;
        return (
          <div key={key} className="stat-card">
            <span className="stat-label">{label}</span>
            <strong className="stat-value">{value}</strong>
          </div>
        );
      })}
    </section>
  );
}