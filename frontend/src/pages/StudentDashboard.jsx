import { useEffect, useState } from 'react';
import api, { errorMessage } from '../services/api';
import ComplaintForm from '../components/ComplaintForm';
import ComplaintList from '../components/ComplaintList';
import FeedbackModal from '../components/FeedbackModal';

export default function StudentDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedbackTarget, setFeedbackTarget] = useState(null);

  useEffect(() => {
    let active = true;

    api
      .get('/complaints/mine')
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
  }, []);

  const handleCreated = (complaint) => {
    setComplaints((prev) => [complaint, ...prev]);
  };

  const handleFeedbackSubmitted = (updated) => {
    setComplaints((prev) => prev.map((item) => (item._id === updated._id ? updated : item)));
    setFeedbackTarget(null);
  };

  return (
    <main className="page student-page">
      <h1>Student Portal</h1>

      <div className="student-layout">
        <ComplaintForm onCreated={handleCreated} />

        <section className="panel">
          <h2>My Complaints</h2>
          {error && <p className="form-error" role="alert">{error}</p>}
          {loading ? (
            <p className="status-text">Loading...</p>
          ) : (
            <ComplaintList complaints={complaints} onGiveFeedback={setFeedbackTarget} />
          )}
        </section>
      </div>

      {feedbackTarget && (
        <FeedbackModal
          complaint={feedbackTarget}
          onClose={() => setFeedbackTarget(null)}
          onSubmitted={handleFeedbackSubmitted}
        />
      )}
    </main>
  );
}