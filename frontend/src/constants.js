export const CATEGORIES = [
  'Classroom Maintenance',
  'Laboratory Equipment',
  'Electricity',
  'Internet Connectivity',
  'Cleanliness',
  'Administrative',
  'Other'
];

export const STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

export const statusClass = (status) => `badge badge-${status.toLowerCase().replace(/\s+/g, '-')}`;

export const formatDate = (value) => (value ? new Date(value).toLocaleString() : '');