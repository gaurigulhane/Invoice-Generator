const StatCard = ({ label, value, description }) => (
  <div className="stat-card">
    <h3>{label}</h3>
    <p className="stat-card__value">{value}</p>
    {description && <span className="stat-card__description">{description}</span>}
  </div>
);

const StatsCards = ({ summary }) => {
  if (!summary) return null;

  const totalAmount = summary.totals?.totalAmount ?? 0;
  const totalInvoices = summary.totals?.totalInvoices ?? 0;
  const paid = summary.totals?.byStatus?.paid?.amount ?? 0;
  const overdue = summary.totals?.byStatus?.overdue?.count ?? 0;
  const totalClients = summary.totalClients ?? 0;

  return (
    <div className="stat-grid">
      <StatCard label="Total Revenue" value={`₹${totalAmount.toFixed(2)}`} description="All invoices combined" />
      <StatCard label="Invoices Sent" value={totalInvoices} description="Across all statuses" />
      <StatCard label="Paid Revenue" value={`₹${paid.toFixed(2)}`} description="Completed payments" />
      <StatCard label="Active Clients" value={totalClients} description="Clients you work with" />
      <StatCard label="Overdue Invoices" value={overdue} description="Needs your attention" />
    </div>
  );
};

export default StatsCards;

