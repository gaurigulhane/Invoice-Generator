import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import InvoiceTable from '../components/InvoiceTable.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchInvoices = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/invoices');
      setInvoices(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load invoices.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const handleDelete = async (invoice) => {
    if (!window.confirm(`Delete invoice ${invoice.invoiceNumber}?`)) return;
    try {
      await api.delete(`/invoices/${invoice._id}`);
      fetchInvoices();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete invoice.');
    }
  };

  const handleDownload = async (invoice) => {
    try {
      const response = await api.get(`/invoices/${invoice._id}/pdf`, {
        responseType: 'blob',
      });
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

  const handleView = (invoice) => {
    navigate(`/invoices/${invoice._id}`);
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading invoices..." />;
  }

  return (
    <div className="page">
      <header className="section-header">
        <div>
          <h2>Invoices</h2>
          <p className="section-subtitle">Track and manage all invoices in one place.</p>
        </div>
        <button type="button" className="button" onClick={() => navigate('/invoices/new')}>
          New Invoice
        </button>
      </header>

      {error && <div className="form-alert form-alert--error">{error}</div>}

      <InvoiceTable invoices={invoices} onView={handleView} onDelete={handleDelete} onDownload={handleDownload} />
    </div>
  );
};

export default Invoices;

