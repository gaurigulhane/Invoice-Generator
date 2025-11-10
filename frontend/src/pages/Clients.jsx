import { useEffect, useState } from 'react';
import api from '../services/api.js';
import ClientTable from '../components/ClientTable.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    companyName: '',
    phone: '',
    address: '',
    gstNumber: '',
  });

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

  useEffect(() => {
    fetchClients();
  }, []);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setError('');
      await api.post('/clients', formData);
      setFormData({
        name: '',
        email: '',
        companyName: '',
        phone: '',
        address: '',
        gstNumber: '',
      });
      fetchClients();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create client.');
    }
  };

  const handleSelectClient = (client) => {
    alert(
      `Client: ${client.name}\nCompany: ${client.companyName || 'N/A'}\nEmail: ${client.email || 'N/A'}\nPhone: ${
        client.phone || 'N/A'
      }`
    );
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading clients..." />;
  }

  return (
    <div className="page">
      <header className="section-header">
        <div>
          <h2>Clients</h2>
          <p className="section-subtitle">Manage client information for rapid invoice creation.</p>
        </div>
      </header>

      {error && <div className="form-alert form-alert--error">{error}</div>}

      <form className="form-card" onSubmit={handleSubmit}>
        <h3>Add a new client</h3>
        <div className="form-grid">
          <label className="form-field">
            <span>Name*</span>
            <input name="name" value={formData.name} onChange={handleInputChange} placeholder="Client name" required />
          </label>
          <label className="form-field">
            <span>Company</span>
            <input name="companyName" value={formData.companyName} onChange={handleInputChange} placeholder="Company name" />
          </label>
          <label className="form-field">
            <span>Email</span>
            <input name="email" type="email" value={formData.email} onChange={handleInputChange} placeholder="client@mail.com" />
          </label>
          <label className="form-field">
            <span>Phone</span>
            <input name="phone" value={formData.phone} onChange={handleInputChange} placeholder="+91-0000000000" />
          </label>
          <label className="form-field form-field--wide">
            <span>Address</span>
            <input name="address" value={formData.address} onChange={handleInputChange} placeholder="Client address" />
          </label>
          <label className="form-field">
            <span>GST Number</span>
            <input name="gstNumber" value={formData.gstNumber} onChange={handleInputChange} placeholder="GSTIN" />
          </label>
        </div>

        <div className="form-actions">
          <button type="submit" className="button">
            Add Client
          </button>
        </div>
      </form>

      <ClientTable clients={clients} onSelect={handleSelectClient} />
    </div>
  );
};

export default Clients;

