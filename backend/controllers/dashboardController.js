const Complaint = require('../models/Complaint');
const User = require('../models/User');

const getStats = async (req, res, next) => {
  try {
    const [statusRows, categoryRows] = await Promise.all([
      Complaint.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Complaint.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }])
    ]);

    const byStatus = Object.fromEntries(statusRows.map((row) => [row._id, row.count]));

    const byCategory = Complaint.CATEGORIES.map((category) => {
      const match = categoryRows.find((row) => row._id === category);
      return { category, count: match ? match.count : 0 };
    });

    res.json({
      total: statusRows.reduce((sum, row) => sum + row.count, 0),
      pending: byStatus['Pending'] || 0,
      inProgress: byStatus['In Progress'] || 0,
      resolved: byStatus['Resolved'] || 0,
      rejected: byStatus['Rejected'] || 0,
      byCategory
    });
  } catch (err) {
    next(err);
  }
};

const listStaff = async (req, res, next) => {
  try {
    const staff = await User.find({ role: 'admin' }).select('name email').sort({ name: 1 });
    res.json({ staff });
  } catch (err) {
    next(err);
  }
};

module.exports = { getStats, listStaff };