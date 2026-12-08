import { useCallback, useEffect, useState } from 'react';
import api, { errorMessage } from '../services/api';
import AdminStats from '../components/AdminStats';
import AdminComplaintTable from '../components/AdminComplaintTable';
import { CATEGORIES, STATUSES } from '../constants';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [staff, setStaff] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [filters, setFilters] = useState({ category: '', status: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    try {
      const res = await api.get('/dashboard/stats');
      setStats(res.data);
    } catch (err) {
      setError(errorMessage(err, 'Statistics could not be loaded'));
    }
  }, []);

  useEffect(() => {
    loadStats();
    api
      .get('/dashboard/staff')
      .then((res) => setStaff(res.data.staff))
      .catch((err) => setError(errorMessage(err, 'Staff list could not be loaded')));
  }, [loadStats]);

  useEffect(() => {
    let active = true;
    const params = {};
    if (filters.category) params.category = filters.category;
    if (filters.status) params.status = filters.status;

    setLoading(true);
    api
      .get('/complaints', { params })
      .then((res) => {
        if (active) setComplaints(res.data.complaints);
      })
      .catch((err) => {
        if (active) setError(errorMessage(err, 'Complaints could not be loaded'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters]);

  const handleFilterChange = (e) => {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async (id, payload) => {
    const res = await api.patch(`/complaints/${id}`, payload);
    setComplaints((prev) => prev.map((item) => (item._id === id ? res.data.complaint : item)));
    loadStats();
  };

  return (
    <main className="page admin-page">
      <h1>Admin Portal</h1>

      {error && <p className="form-error" role="alert">{error}</p>}

      <AdminStats stats={stats} />

      <section className="panel">
        <h2>All Complaints</h2>

        <div className="filters">
          <div>
            <label htmlFor="filter-category">Category</label>
            <select
              id="filter-category"
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
            >
              <option value="">All categories</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-status">Status</label>
            <select
              id="filter-status"
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
            >
              <option value="">All statuses</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <p className="status-text">Loading...</p>
        ) : (
          <AdminComplaintTable complaints={complaints} staff={staff} onSave={handleSave} />
        )}
      </section>
    </main>
  );
}