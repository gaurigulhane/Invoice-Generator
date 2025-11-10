import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import api from '../services/api.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

const InvoiceDetail = () => {
  const { invoiceId } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        setIsLoading(true);
        const response = await api.get(`/invoices/${invoiceId}`);
        setInvoice(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load invoice.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchInvoice();
  }, [invoiceId]);

  const handleDownload = async () => {
    try {
      const response = await api.get(`/invoices/${invoiceId}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${invoice.invoiceNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to download PDF.');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete invoice ${invoice.invoiceNumber}?`)) return;
    try {
      await api.delete(`/invoices/${invoiceId}`);
      navigate('/invoices');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete invoice.');
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading invoice..." />;
  }

  if (error) {
    return <div className="form-alert form-alert--error">{error}</div>;
  }

  if (!invoice) {
    return <div className="empty-state">Invoice not found.</div>;
  }

  return (
    <div className="page">
      <header className="section-header">
        <div>
          <h2>{invoice.invoiceNumber}</h2>
          <p className="section-subtitle">
            Issued {format(new Date(invoice.issueDate), 'dd MMM yyyy')} • Due {format(new Date(invoice.dueDate), 'dd MMM yyyy')}
          </p>
        </div>
        <div className="section-actions">
          <button type="button" className="button button--secondary" onClick={handleDownload}>
            Download PDF
          </button>
          <button type="button" className="button button--danger" onClick={handleDelete}>
            Delete
          </button>
        </div>
      </header>

      <section className="card">
        <h3>Client</h3>
        <p>
          <strong>{invoice.client?.name}</strong>
        </p>
        {invoice.client?.companyName && <p>{invoice.client.companyName}</p>}
        {invoice.client?.email && <p>{invoice.client.email}</p>}
        {invoice.client?.phone && <p>{invoice.client.phone}</p>}
        {invoice.client?.address && <p>{invoice.client.address}</p>}
      </section>

      <section className="card">
        <h3>Items</h3>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Description</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, index) => (
                <tr key={index}>
                  <td>{item.description}</td>
                  <td>{item.quantity}</td>
                  <td>₹{item.unitPrice.toFixed(2)}</td>
                  <td>₹{item.amount.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="summary-panel">
        <p>
          Subtotal: <strong>₹{invoice.subtotal.toFixed(2)}</strong>
        </p>
        <p>
          Tax ({invoice.taxRate}%): <strong>₹{invoice.taxAmount.toFixed(2)}</strong>
        </p>
        <p>
          Discount: <strong>₹{invoice.discountAmount.toFixed(2)}</strong>
        </p>
        <p className="summary-panel__total">
          Total: <strong>₹{invoice.total.toFixed(2)}</strong>
        </p>
      </section>

      {invoice.notes && (
        <section className="card">
          <h3>Notes</h3>
          <p>{invoice.notes}</p>
        </section>
      )}

      {invoice.terms && (
        <section className="card">
          <h3>Terms</h3>
          <p>{invoice.terms}</p>
        </section>
      )}
    </div>
  );
};

export default InvoiceDetail;

