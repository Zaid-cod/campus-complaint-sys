import { useState } from 'react';
import api, { errorMessage } from '../services/api';

export default function FeedbackModal({ complaint, onClose, onSubmitted }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post(`/complaints/mine/${complaint._id}/feedback`, {
        rating: Number(rating),
        comment
      });
      onSubmitted(res.data.complaint);
    } catch (err) {
      setError(errorMessage(err, 'Feedback could not be submitted'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="feedback-title">
      <form className="modal" onSubmit={handleSubmit}>
        <h2 id="feedback-title">Feedback for {complaint.trackingId}</h2>

        {error && <p className="form-error" role="alert">{error}</p>}

        <label htmlFor="rating">Rating</label>
        <select id="rating" value={rating} onChange={(e) => setRating(e.target.value)}>
          <option value={5}>5 - Excellent</option>
          <option value={4}>4 - Good</option>
          <option value={3}>3 - Average</option>
          <option value={2}>2 - Poor</option>
          <option value={1}>1 - Very poor</option>
        </select>

        <label htmlFor="comment">Comment</label>
        <textarea
          id="comment"
          rows={4}
          maxLength={500}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />

        <div className="modal-actions">
          <button type="button" className="secondary" onClick={onClose}>Cancel</button>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Sending...' : 'Submit Feedback'}
          </button>
        </div>
      </form>
    </div>
  );
}