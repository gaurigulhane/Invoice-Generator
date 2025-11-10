import { format } from 'date-fns';

const statusColors = {
  draft: 'status-pill status-pill--draft',
  sent: 'status-pill status-pill--sent',
  paid: 'status-pill status-pill--paid',
  overdue: 'status-pill status-pill--overdue',
};

const InvoiceTable = ({ invoices, onView, onDelete, onDownload }) => {
  if (!invoices?.length) {
    return <div className="empty-state">No invoices yet. Create one to get started.</div>;
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Invoice #</th>
            <th>Client</th>
            <th>Issue Date</th>
            <th>Due Date</th>
            <th>Status</th>
            <th>Total</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((invoice) => (
            <tr key={invoice._id}>
              <td>{invoice.invoiceNumber}</td>
              <td>{invoice.client?.name}</td>
              <td>{format(new Date(invoice.issueDate), 'dd MMM yyyy')}</td>
              <td>{format(new Date(invoice.dueDate), 'dd MMM yyyy')}</td>
              <td>
                <span className={statusColors[invoice.status] || 'status-pill'}>{invoice.status}</span>
              </td>
              <td>₹{invoice.total.toFixed(2)}</td>
              <td className="table-actions">
                <button type="button" className="button button--link" onClick={() => onView(invoice)}>
                  View
                </button>
                <button type="button" className="button button--link" onClick={() => onDownload(invoice)}>
                  PDF
                </button>
                <button type="button" className="button button--link button--danger" onClick={() => onDelete(invoice)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default InvoiceTable;

