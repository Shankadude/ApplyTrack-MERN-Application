import { useCallback, useEffect, useState } from 'react';
import {
  fetchApplications,
  fetchStats,
  createApplication,
  updateApplication,
  deleteApplication,
} from './services/api';
import StatsBar from './components/StatsBar';
import ApplicationForm from './components/ApplicationForm';
import './App.css';

const STATUS_FILTERS = ['All', 'Applied', 'Online Assessment', 'Interview', 'Offer', 'Rejected'];

export default function App() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({ total: 0, byStatus: {} });
  const [filters, setFilters] = useState({ status: 'All', search: '', sort: 'newest' });
  const [editingItem, setEditingItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [appsRes, statsRes] = await Promise.all([
        fetchApplications(filters),
        fetchStats(),
      ]);
      setApplications(appsRes.data);
      setStats(statsRes.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Debounce search input slightly to avoid firing a request on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => loadData(), 250);
    return () => clearTimeout(timer);
  }, [loadData]);

  const handleSave = async (formData) => {
    if (editingItem) {
      await updateApplication(editingItem._id, formData);
      setEditingItem(null);
    } else {
      await createApplication(formData);
    }
    await loadData();
  };

  const handleQuickStatusChange = async (id, newStatus) => {
    try {
      await updateApplication(id, { status: newStatus });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id, company) => {
    if (!window.confirm(`Delete application for ${company}?`)) return;
    try {
      await deleteApplication(id);
      if (editingItem?._id === id) setEditingItem(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1>ApplyTrack</h1>
        <p>Track your internship &amp; full-time job pipeline in one place.</p>
      </header>

      <StatsBar stats={stats} />

      <ApplicationForm
        onSubmit={handleSave}
        editingItem={editingItem}
        onCancelEdit={() => setEditingItem(null)}
      />

      <section className="card toolbar">
        <input
          type="search"
          placeholder="Search company or role..."
          value={filters.search}
          onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
        />

        <select
          value={filters.status}
          onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
        >
          {STATUS_FILTERS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={filters.sort}
          onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </section>

      {error && <p className="error-banner">{error}</p>}

      <section className="card">
        {loading ? (
          <p className="muted">Loading applications...</p>
        ) : applications.length === 0 ? (
          <p className="muted">No applications match your criteria.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Company &amp; Role</th>
                  <th>Type</th>
                  <th>Applied</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app._id}>
                    <td>
                      <strong>{app.company}</strong> — {app.role}
                      {app.notes && <div className="subtext">{app.notes}</div>}
                      {app.jobUrl && (
                        <a href={app.jobUrl} target="_blank" rel="noreferrer" className="link">
                          Job Link ↗
                        </a>
                      )}
                    </td>
                    <td>{app.jobType}</td>
                    <td>{new Date(app.appliedDate).toLocaleDateString()}</td>
                    <td>
                      <select
                        className={`status-badge status-${app.status.toLowerCase().replace(/\s+/g, '-')}`}
                        value={app.status}
                        onChange={(e) => handleQuickStatusChange(app._id, e.target.value)}
                      >
                        {STATUS_FILTERS.filter((s) => s !== 'All').map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="action-cell">
                      <button
                        className="btn-secondary"
                        onClick={() => {
                          setEditingItem(app);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-danger"
                        onClick={() => handleDelete(app._id, app.company)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}