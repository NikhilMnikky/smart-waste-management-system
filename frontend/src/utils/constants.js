export const WASTE_TYPES = [
  'Organic',
  'Plastic',
  'Paper',
  'E-waste',
  'Metal',
  'Mixed waste',
  'Other',
];

export const REQUEST_STATUSES = [
  'Pending',
  'Approved',
  'Assigned',
  'Pickup Scheduled',
  'Collected',
  'Completed',
  'Rejected',
  'Cancelled',
];

export const TIMELINE_STEPS = [
  { status: 'Pending', label: 'Request Submitted', description: 'Submitted by citizen' },
  { status: 'Approved', label: 'Approved', description: 'Verified by admin' },
  { status: 'Assigned', label: 'Collector Assigned', description: 'Staff assigned to pickup' },
  { status: 'Pickup Scheduled', label: 'Pickup Scheduled', description: 'Time slot confirmed' },
  { status: 'Collected', label: 'Waste Collected', description: 'Picked up from location' },
  { status: 'Completed', label: 'Completed', description: 'Processed & closed' },
];

export const TIME_SLOTS = [
  '08:00 AM - 10:00 AM',
  '10:00 AM - 12:00 PM',
  '12:00 PM - 02:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 06:00 PM',
];

export const STATUS_COLORS = {
  Pending: 'badge-amber',
  Approved: 'badge-sky',
  Assigned: 'badge-indigo',
  'Pickup Scheduled': 'badge-purple',
  Collected: 'badge-teal',
  Completed: 'badge-green',
  Rejected: 'badge-red',
  Cancelled: 'badge-gray',
};

export const PRIORITY_COLORS = {
  Normal: 'badge-gray',
  Urgent: 'badge-red',
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
