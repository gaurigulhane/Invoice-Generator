import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import InvoiceForm from '../forms/InvoiceForm.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

const InvoiceCreate = () => {
  const [clients, setClients] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchClients = async () => {
      try {
        setIsLoading(true);
        const response = await api.get('/clients');
        setClients(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load clients.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchClients();
  }, []);

  const handleSubmit = async (values) => {
    try {
      await api.post('/invoices', values);
      navigate('/invoices');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create invoice.');
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Preparing invoice form..." />;
  }

  return (
    <div className="page">
      <header className="section-header">
        <div>
          <h2>New Invoice</h2>
          <p className="section-subtitle">Fill in the details to generate a new invoice.</p>
        </div>
      </header>

      {error && <div className="form-alert form-alert--error">{error}</div>}

      <InvoiceForm clients={clients} onSubmit={handleSubmit} />
    </div>
  );
};

export default InvoiceCreate;

