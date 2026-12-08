import { useState } from 'react';
import { errorMessage } from '../services/api';
import { STATUSES, formatDate, statusClass } from '../constants';

function ComplaintRow({ complaint, staff, onSave }) {
  const [status, setStatus] = useState(complaint.status);
  const [assignedTo, setAssignedTo] = useState(complaint.assignedTo ? complaint.assignedTo._id : '');
  const [resolutionNotes, setResolutionNotes] = useState(complaint.resolutionNotes || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const dirty =
    status !== complaint.status ||
    assignedTo !== (complaint.assignedTo ? complaint.assignedTo._id : '') ||
    resolutionNotes !== (complaint.resolutionNotes || '');

  const handleSave = async () => {
    setError('');
    setSaving(true);
    try {
      await onSave(complaint._id, {
        status,
        assignedTo: assignedTo || null,
        resolutionNotes
      });
    } catch (err) {
      setError(errorMessage(err, 'Update failed'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <tr>
      <td data-label="Tracking ID">{complaint.trackingId}</td>
      <td data-label="Student">
        {complaint.studentId ? (
          <>
            {complaint.studentId.name}
            <br />
            <small>{complaint.studentId.email}</small>
          </>
        ) : (
          'Removed user'
        )}
      </td>
      <td data-label="Category">{complaint.category}</td>
      <td data-label="Complaint">
        <p>{complaint.description}</p>
        {complaint.details && <small>{complaint.details}</small>}
        <small className="block">{formatDate(complaint.createdAt)}</small>
        {complaint.feedback && complaint.feedback.submittedAt && (
          <small className="block">
            Feedback: {complaint.feedback.rating}/5
            {complaint.feedback.comment ? ` - ${complaint.feedback.comment}` : ''}
          </small>
        )}
      </td>
      <td data-label="Status">
        <span className={statusClass(complaint.status)}>{complaint.status}</span>
        <select
          aria-label={`Status for ${complaint.trackingId}`}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {STATUSES.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </td>
      <td data-label="Assigned to">
        <select
          aria-label={`Assignee for ${complaint.trackingId}`}
          value={assignedTo}
          onChange={(e) => setAssignedTo(e.target.value)}
        >
          <option value="">Unassigned</option>
          {staff.map((member) => (
            <option key={member._id} value={member._id}>{member.name}</option>
          ))}
        </select>
      </td>
      <td data-label="Resolution notes">
        <textarea
          aria-label={`Resolution notes for ${complaint.trackingId}`}
          rows={3}
          maxLength={1000}
          value={resolutionNotes}
          onChange={(e) => setResolutionNotes(e.target.value)}
        />
      </td>
      <td data-label="Action">
        <button type="button" onClick={handleSave} disabled={!dirty || saving}>
          {saving ? 'Saving...' : 'Save'}
        </button>
        {error && <p className="form-error" role="alert">{error}</p>}
      </td>
    </tr>
  );
}

export default function AdminComplaintTable({ complaints, staff, onSave }) {
  if (complaints.length === 0) {
    return <p className="status-text">No complaints match the selected filters.</p>;
  }

  return (
    <div className="table-wrap">
      <table className="complaint-table">
        <thead>
          <tr>
            <th>Tracking ID</th>
            <th>Student</th>
            <th>Category</th>
            <th>Complaint</th>
            <th>Status</th>
            <th>Assigned to</th>
            <th>Resolution notes</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {complaints.map((complaint) => (
            <ComplaintRow
              key={complaint._id}
              complaint={complaint}
              staff={staff}
              onSave={onSave}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}