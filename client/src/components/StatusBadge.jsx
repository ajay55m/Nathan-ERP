import React from 'react';

const STATUS_MAP = {
  paid: 'badge-success',
  active: 'badge-success',
  completed: 'badge-success',
  delivered: 'badge-success',
  approved: 'badge-success',
  verified: 'badge-success',
  'in stock': 'badge-success',
  closed: 'badge-success',

  pending: 'badge-warning',
  processing: 'badge-warning',
  'in transit': 'badge-warning',
  scheduled: 'badge-warning',
  'due today': 'badge-warning',
  'low stock': 'badge-warning',
  draft: 'badge-warning',

  overdue: 'badge-danger',
  inactive: 'badge-danger',
  cancelled: 'badge-danger',
  rejected: 'badge-danger',
  'out of stock': 'badge-danger',
  damage: 'badge-danger',
  loss: 'badge-danger',

  partial: 'badge-info',
  received: 'badge-info',
  correction: 'badge-info',
  foreclosed: 'badge-primary',
};

export default function StatusBadge({ status }) {
  const key = String(status || '').trim().toLowerCase();
  const variant = STATUS_MAP[key] || 'badge-neutral';
  return <span className={`badge ${variant}`}>{status || '-'}</span>;
}
