import { useCallback, useEffect, useRef, useState } from 'react';
import {
  fetchApplications,
  fetchStats,
  createApplication,
  importApplications,
  updateApplication,
  deleteApplication,
} from './services/api';
import StatsBar from './components/StatsBar';
import ApplicationForm from './components/ApplicationForm';
import './App.css';

const STATUS_FILTERS = ['All', 'Applied', 'Online Assessment', 'Interview', 'Offer', 'Rejected'];

const escapeCsvCell = (value) => {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const parseCsvText = (text) => {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && next === '\n') i += 1;
      row.push(cell);
      if (row.some((v) => v.trim() !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    if (row.some((v) => v.trim() !== '')) rows.push(row);
  }

  if (rows.length < 2) return [];

  const headerMap = {
    company: 'company',
    role: 'role',
    type: 'jobType',
    jobtype: 'jobType',
    status: 'status',
    'applied date': 'appliedDate',
    applieddate: 'appliedDate',
    'job url': 'jobUrl',
    joburl: 'jobUrl',
    notes: 'notes',
  };

  const headers = rows[0].map((h) => headerMap[h.trim().toLowerCase()] || null);

  return rows.slice(1).map((cols) => {
    const record = {};
    headers.forEach((key, index) => {
      if (key) record[key] = (cols[index] ?? '').trim();
    });
    return record;
  });
};

export default function App() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({ total: 0, byStatus: {} });
  const [filters, setFilters] = useState({ status: 'All', search: '', sort: 'newest' });
  const [editingItem, setEditingItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);
  const [notice, setNotice] = useState('');
  const [importing, setImporting] = useState(false);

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

  const handleImportCsv = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setImporting(true);
      setError('');
      setNotice('');
      const text = await file.text();
      const parsedRows = parseCsvText(text);

      if (parsedRows.length === 0) {
        setError('CSV file is empty or missing valid headers.');
        return;
      }

      const res = await importApplications(parsedRows);
      const skippedMsg = res.skippedCount ? ` (${res.skippedCount} skipped)` : '';
      setNotice(`Imported ${res.importedCount} applications${skippedMsg}.`);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  const handleExportCsv = () => {
    if (applications.length === 0) return;

    const headers = [
      'Company',
      'Role',
      'Type',
      'Status',
      'Applied Date',
      'Job URL',
      'Notes',
    ];

    const rows = applications.map((app) => [
      app.company,
      app.role,
      app.jobType,
      app.status,
      app.appliedDate ? new Date(app.appliedDate).toISOString().split('T')[0] : '',
      app.jobUrl || '',
      app.notes || '',
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeCsvCell).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'applytrack-applications.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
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

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          onChange={handleImportCsv}
          style={{ display: 'none' }}
        />

        <button
          type="button"
          className="btn-secondary"
          onClick={() => fileInputRef.current?.click()}
          disabled={importing}
        >
          {importing ? 'Importing...' : 'Import CSV'}
        </button>

        <button
          type="button"
          className="btn-secondary"
          onClick={handleExportCsv}
          disabled={applications.length === 0}
        >
          Export CSV
        </button>
      </section>

      {error && <p className="error-banner">{error}</p>}
      {notice && <p className="success-banner">{notice}</p>}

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