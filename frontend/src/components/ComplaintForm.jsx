import { useState } from 'react';
import api, { errorMessage } from '../services/api';
import { CATEGORIES } from '../constants';

const emptyForm = { category: CATEGORIES[0], description: '', details: '' };

export default function ComplaintForm({ onCreated }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCreated(null);
    setSubmitting(true);
    try {
      const res = await api.post('/complaints', form);
      setCreated(res.data.complaint);
      setForm(emptyForm);
      onCreated(res.data.complaint);
    } catch (err) {
      setError(errorMessage(err, 'Complaint could not be submitted'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="panel complaint-form" onSubmit={handleSubmit}>
      <h2>Submit a Complaint</h2>

      {error && <p className="form-error" role="alert">{error}</p>}
      {created && (
        <p className="form-success" role="status">
          Complaint submitted. Tracking ID: <strong>{created.trackingId}</strong>
        </p>
      )}

      <label htmlFor="category">Category</label>
      <select id="category" name="category" value={form.category} onChange={handleChange} required>
        {CATEGORIES.map((category) => (
          <option key={category} value={category}>{category}</option>
        ))}
      </select>

      <label htmlFor="description">Description</label>
      <textarea
        id="description"
        name="description"
        rows={4}
        maxLength={1000}
        value={form.description}
        onChange={handleChange}
        required
      />

      <label htmlFor="details">Relevant details (room, building, time)</label>
      <textarea
        id="details"
        name="details"
        rows={3}
        maxLength={1000}
        value={form.details}
        onChange={handleChange}
      />

      <button type="submit" disabled={submitting}>
        {submitting ? 'Submitting...' : 'Submit Complaint'}
      </button>
    </form>
  );
}