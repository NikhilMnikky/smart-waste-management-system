import React from 'react';
import { STATUS_COLORS, PRIORITY_COLORS } from '../utils/constants';

export const StatusBadge = ({ status }) => {
  const cls = STATUS_COLORS[status] || 'badge-gray';
  return <span className={`badge ${cls}`}>{status}</span>;
};

export const PriorityBadge = ({ priority }) => {
  const cls = PRIORITY_COLORS[priority] || 'badge-gray';
  return <span className={`badge ${cls}`}>{priority || 'Normal'}</span>;
};
