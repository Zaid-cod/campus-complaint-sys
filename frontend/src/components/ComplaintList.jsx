import { formatDate, statusClass } from '../constants';

export default function ComplaintList({ complaints, onGiveFeedback }) {
  if (complaints.length === 0) {
    return <p className="status-text">You have not submitted any complaints yet.</p>;
  }

  return (
    <ul className="complaint-list">
      {complaints.map((complaint) => {
        const feedbackGiven = Boolean(complaint.feedback && complaint.feedback.submittedAt);
        const canGiveFeedback = complaint.status === 'Resolved' && !feedbackGiven;

        return (
          <li key={complaint._id} className="complaint-card">
            <div className="complaint-card-head">
              <span className="tracking-id">{complaint.trackingId}</span>
              <span className={statusClass(complaint.status)}>{complaint.status}</span>
            </div>

            <p className="complaint-category">{complaint.category}</p>
            <p>{complaint.description}</p>

            {complaint.details && (
              <p className="complaint-meta">Details: {complaint.details}</p>
            )}

            <p className="complaint-meta">Submitted: {formatDate(complaint.createdAt)}</p>
            <p className="complaint-meta">Last updated: {formatDate(complaint.updatedAt)}</p>

            {complaint.assignedTo && (
              <p className="complaint-meta">Assigned to: {complaint.assignedTo.name}</p>
            )}

            {complaint.resolutionNotes && (
              <div className="resolution">
                <strong>Resolution details</strong>
                <p>{complaint.resolutionNotes}</p>
              </div>
            )}

            {feedbackGiven && (
              <div className="feedback-given">
                <strong>Your feedback: {complaint.feedback.rating}/5</strong>
                {complaint.feedback.comment && <p>{complaint.feedback.comment}</p>}
              </div>
            )}

            {canGiveFeedback && (
              <button type="button" onClick={() => onGiveFeedback(complaint)}>
                Give Feedback
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}