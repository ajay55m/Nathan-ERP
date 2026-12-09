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
  sent: 'badge-success',
  checked_out: 'badge-success',
  confirmed: 'badge-info',
  dispatched: 'badge-info',

  pending: 'badge-warning',
  processing: 'badge-warning',
  'in transit': 'badge-warning',
  scheduled: 'badge-warning',
  upcoming: 'badge-warning',
  'due today': 'badge-warning',
  'low stock': 'badge-warning',
  draft: 'badge-warning',
  new: 'badge-primary',
  contacted: 'badge-info',
  paused: 'badge-neutral',

  overdue: 'badge-danger',
  inactive: 'badge-danger',
  cancelled: 'badge-danger',
  rejected: 'badge-danger',
  failed: 'badge-danger',
  'out of stock': 'badge-danger',
  damage: 'badge-danger',
  loss: 'badge-danger',

  partial: 'badge-info',
  received: 'badge-info',
  correction: 'badge-info',
  foreclosed: 'badge-primary',
};

export default function StatusBadge({ status }) {
  const raw = String(status || '').trim();
  const key = raw.toLowerCase();
  const variant = STATUS_MAP[key] || 'badge-neutral';
  const label = raw ? raw.replaceAll('_', ' ') : '-';

  return (
    <span className={`badge ${variant}`}>
      <span className="badge-dot" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
