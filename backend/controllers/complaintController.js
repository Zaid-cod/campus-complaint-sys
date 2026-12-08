const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');
const User = require('../models/User');

const createComplaint = async (req, res, next) => {
  try {
    const { category, description, details } = req.body;

    if (typeof category !== 'string' || !Complaint.CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Select a valid category' });
    }

    if (typeof description !== 'string' || !description.trim()) {
      return res.status(400).json({ message: 'Description is required' });
    }

    if (details !== undefined && typeof details !== 'string') {
      return res.status(400).json({ message: 'Details must be text' });
    }

    const complaint = await Complaint.create({
      studentId: req.user.id,
      category,
      description,
      details: details || '',
      status: 'Pending'
    });

    res.status(201).json({ complaint });
  } catch (err) {
    next(err);
  }
};

const getMyComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ studentId: req.user.id })
      .populate('assignedTo', 'name')
      .sort({ createdAt: -1 });

    res.json({ complaints });
  } catch (err) {
    next(err);
  }
};

const getMyComplaint = async (req, res, next) => {
  try {
    await req.complaint.populate('assignedTo', 'name');
    res.json({ complaint: req.complaint });
  } catch (err) {
    next(err);
  }
};

const submitFeedback = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const complaint = req.complaint;

    if (complaint.status !== 'Resolved') {
      return res.status(400).json({ message: 'Feedback is allowed only for resolved complaints' });
    }

    if (complaint.feedback && complaint.feedback.submittedAt) {
      return res.status(409).json({ message: 'Feedback has already been submitted' });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be a whole number from 1 to 5' });
    }

    if (comment !== undefined && (typeof comment !== 'string' || comment.length > 500)) {
      return res.status(400).json({ message: 'Comment must be text up to 500 characters' });
    }

    const updated = await Complaint.findOneAndUpdate(
      {
        _id: complaint._id,
        studentId: req.user.id,
        status: 'Resolved',
        'feedback.submittedAt': { $exists: false }
      },
      {
        $set: {
          feedback: {
            rating,
            comment: comment ? comment.trim() : '',
            submittedAt: new Date()
          }
        }
      },
      { new: true, runValidators: true }
    ).populate('assignedTo', 'name');

    if (!updated) {
      return res.status(409).json({ message: 'Feedback could not be submitted' });
    }

    res.json({ complaint: updated });
  } catch (err) {
    next(err);
  }
};

const getAllComplaints = async (req, res, next) => {
  try {
    const { category, status } = req.query;
    const filter = {};

    if (category !== undefined) {
      if (typeof category !== 'string' || !Complaint.CATEGORIES.includes(category)) {
        return res.status(400).json({ message: 'Invalid category filter' });
      }
      filter.category = category;
    }

    if (status !== undefined) {
      if (typeof status !== 'string' || !Complaint.STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Invalid status filter' });
      }
      filter.status = status;
    }

    const complaints = await Complaint.find(filter)
      .populate('studentId', 'name email')
      .populate('assignedTo', 'name')
      .sort({ createdAt: -1 });

    res.json({ complaints });
  } catch (err) {
    next(err);
  }
};

const getComplaintById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    const complaint = await Complaint.findById(req.params.id)
      .populate('studentId', 'name email')
      .populate('assignedTo', 'name');

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    res.json({ complaint });
  } catch (err) {
    next(err);
  }
};

const updateComplaint = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, assignedTo, resolutionNotes } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (status !== undefined) {
      if (typeof status !== 'string' || !Complaint.STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
      }
      complaint.status = status;
    }

    if (assignedTo !== undefined) {
      if (assignedTo === null || assignedTo === '') {
        complaint.assignedTo = null;
      } else {
        if (typeof assignedTo !== 'string' || !mongoose.isValidObjectId(assignedTo)) {
          return res.status(400).json({ message: 'Invalid assignee' });
        }
        const staff = await User.findOne({ _id: assignedTo, role: 'admin' }).select('_id');
        if (!staff) {
          return res.status(400).json({ message: 'Assignee must be a staff member' });
        }
        complaint.assignedTo = staff._id;
      }
    }

    if (resolutionNotes !== undefined) {
      if (typeof resolutionNotes !== 'string') {
        return res.status(400).json({ message: 'Resolution notes must be text' });
      }
      complaint.resolutionNotes = resolutionNotes;
    }

    await complaint.save();
    await complaint.populate([
      { path: 'studentId', select: 'name email' },
      { path: 'assignedTo', select: 'name' }
    ]);

    res.json({ complaint });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createComplaint,
  getMyComplaints,
  getMyComplaint,
  submitFeedback,
  getAllComplaints,
  getComplaintById,
  updateComplaint
};