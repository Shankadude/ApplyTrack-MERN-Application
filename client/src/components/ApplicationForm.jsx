import { useEffect, useState } from 'react';

const STATUSES = ['Applied', 'Online Assessment', 'Interview', 'Offer', 'Rejected'];
const JOB_TYPES = ['Internship', 'Full-Time', 'Contract'];

const INITIAL_FORM = {
  company: '',
  role: '',
  jobType: 'Internship',
  status: 'Applied',
  appliedDate: new Date().toISOString().split('T')[0],
  jobUrl: '',
  notes: '',
};

export default function ApplicationForm({ onSubmit, editingItem, onCancelEdit }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [localError, setLocalError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingItem) {
      setForm({
        company: editingItem.company || '',
        role: editingItem.role || '',
        jobType: editingItem.jobType || 'Internship',
        status: editingItem.status || 'Applied',
        appliedDate: editingItem.appliedDate
          ? editingItem.appliedDate.split('T')[0]
          : INITIAL_FORM.appliedDate,
        jobUrl: editingItem.jobUrl || '',
        notes: editingItem.notes || '',
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setLocalError('');
  }, [editingItem]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    if (!form.company.trim() || !form.role.trim()) {
      setLocalError('Company and Role are required.');
      return;
    }

    if (form.jobUrl.trim() && !/^https?:\/\/.+/i.test(form.jobUrl.trim())) {
      setLocalError('Job URL must begin with http:// or https://');
      return;
    }

    try {
      setSubmitting(true);
      await onSubmit(form);
      if (!editingItem) setForm(INITIAL_FORM);
    } catch (err) {
      setLocalError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <h2>{editingItem ? 'Edit Application' : 'Add New Application'}</h2>
      {localError && <p className="error-banner">{localError}</p>}

      <div className="form-grid">
        <label>
          Company *
          <input
            name="company"
            value={form.company}
            onChange={handleChange}
            placeholder="e.g. Razorpay"
            required
          />
        </label>

        <label>
          Role *
          <input
            name="role"
            value={form.role}
            onChange={handleChange}
            placeholder="e.g. SDE Intern"
            required
          />
        </label>

        <label>
          Type
          <select name="jobType" value={form.jobType} onChange={handleChange}>
            {JOB_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>

        <label>
          Status
          <select name="status" value={form.status} onChange={handleChange}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>

        <label>
          Applied Date
          <input
            type="date"
            name="appliedDate"
            value={form.appliedDate}
            onChange={handleChange}
          />
        </label>

        <label>
          Job Posting URL
          <input
            name="jobUrl"
            value={form.jobUrl}
            onChange={handleChange}
            placeholder="https://..."
          />
        </label>
      </div>

      <label className="notes-field">
        Notes
        <textarea
          name="notes"
          rows={2}
          value={form.notes}
          onChange={handleChange}
          placeholder="Referral contact, OA deadline, tech stack..."
        />
      </label>

      <div className="form-actions">
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : editingItem ? 'Update Application' : 'Add Application'}
        </button>
        {editingItem && (
          <button type="button" className="btn-secondary" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}