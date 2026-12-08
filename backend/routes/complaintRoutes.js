const express = require('express');
const {
  createComplaint,
  getMyComplaints,
  getMyComplaint,
  submitFeedback,
  getAllComplaints,
  getComplaintById,
  updateComplaint
} = require('../controllers/complaintController');
const { protect, authorize, ownsComplaint } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', authorize('student'), createComplaint);
router.get('/mine', authorize('student'), getMyComplaints);
router.get('/mine/:id', authorize('student'), ownsComplaint, getMyComplaint);
router.post('/mine/:id/feedback', authorize('student'), ownsComplaint, submitFeedback);

router.get('/', authorize('admin'), getAllComplaints);
router.get('/:id', authorize('admin'), getComplaintById);
router.patch('/:id', authorize('admin'), updateComplaint);

module.exports = router;
