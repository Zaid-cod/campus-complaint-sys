export default function AdminStats({ stats }) {
  if (!stats) {
    return <p className="status-text">Loading statistics...</p>;
  }

  const cards = [
    { label: 'Total', value: stats.total },
    { label: 'Pending', value: stats.pending },
    { label: 'In Progress', value: stats.inProgress },
    { label: 'Resolved', value: stats.resolved },
    { label: 'Rejected', value: stats.rejected }
  ];

  return (
    <section className="stats">
      <div className="stat-grid">
        {cards.map((card) => (
          <div key={card.label} className="stat-card">
            <span className="stat-value">{card.value}</span>
            <span className="stat-label">{card.label}</span>
          </div>
        ))}
      </div>

      <div className="panel">
        <h2>Complaints by Category</h2>
        <ul className="category-counts">
          {stats.byCategory.map((row) => (
            <li key={row.category}>
              <span>{row.category}</span>
              <strong>{row.count}</strong>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}