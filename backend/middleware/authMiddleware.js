const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const Complaint = require('../models/Complaint');

const protect = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }

  try {
    const user = await User.findById(decoded.id).select('_id role');
    if (!user) {
      return res.status(401).json({ message: 'Account no longer exists' });
    }
    req.user = { id: user._id.toString(), role: user.role };
    next();
  } catch (err) {
    next(err);
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Access denied' });
  }
  next();
};

const ownsComplaint = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint || complaint.studentId.toString() !== req.user.id) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    req.complaint = complaint;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { protect, authorize, ownsComplaint };