import { useEffect, useMemo, useState } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { format } from 'date-fns';
import api from '../services/api.js';
import StatsCards from '../components/StatsCards.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        setIsLoading(true);
        const response = await api.get('/reports/dashboard');
        setSummary(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard data.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSummary();
  }, []);

  const chartData = useMemo(() => {
    if (!summary?.recentMonths) return [];
    return [...summary.recentMonths]
      .reverse()
      .map((entry) => ({
        month: format(new Date(entry.year, entry.month - 1), 'MMM yyyy'),
        total: entry.total,
        count: entry.count,
      }));
  }, [summary]);

  if (isLoading) {
    return <LoadingSpinner message="Loading dashboard..." />;
  }

  if (error) {
    return <div className="form-alert form-alert--error">{error}</div>;
  }

  return (
    <div className="page">
      <StatsCards summary={summary} />

      <section className="card">
        <header className="section-header">
          <h2>Revenue (Last 6 Months)</h2>
        </header>
        {chartData.length ? (
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity={0.8} />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" />
              <YAxis />
              <CartesianGrid strokeDasharray="3 3" />
              <Tooltip formatter={(value) => `₹${Number(value).toFixed(2)}`} />
              <Area type="monotone" dataKey="total" stroke="#4f46e5" fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="empty-state">No revenue data yet. Create invoices to see analytics.</div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;

