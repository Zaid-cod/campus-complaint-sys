const mongoose = require('mongoose');
const crypto = require('crypto');

const CATEGORIES = [
  'Classroom Maintenance',
  'Laboratory Equipment',
  'Electricity',
  'Internet Connectivity',
  'Cleanliness',
  'Administrative',
  'Other'
];

const STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

const complaintSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      unique: true,
      index: true
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    category: {
      type: String,
      enum: CATEGORIES,
      required: true
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },
    details: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ''
    },
    status: {
      type: String,
      enum: STATUSES,
      default: 'Pending'
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    resolutionNotes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ''
    },
    feedback: {
      rating: {
        type: Number,
        min: 1,
        max: 5
      },
      comment: {
        type: String,
        trim: true,
        maxlength: 500
      },
      submittedAt: {
        type: Date
      }
    }
  },
  { timestamps: true }
);

complaintSchema.pre('validate', function (next) {
  if (!this.trackingId) {
    const stamp = Date.now().toString(36).toUpperCase();
    const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    this.trackingId = `CMP-${stamp}-${suffix}`;
  }
  next();
});

complaintSchema.statics.CATEGORIES = CATEGORIES;
complaintSchema.statics.STATUSES = STATUSES;

module.exports = mongoose.model('Complaint', complaintSchema);