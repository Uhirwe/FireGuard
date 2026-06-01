export const ROLES = {
  ADMIN: 'ADMIN',
  INSPECTOR: 'INSPECTOR',
  CUSTOMER_SERVICE_OFFICER: 'CUSTOMER_SERVICE_OFFICER',
};

export const ROLE_LABELS = {
  ADMIN: 'Administrator',
  INSPECTOR: 'Inspector',
  CUSTOMER_SERVICE_OFFICER: 'Customer Service Officer',
};

export const EXTINGUISHER_STATUSES = [
  'ACTIVE',
  'EXPIRING_SOON',
  'EXPIRED',
  'UNDER_MAINTENANCE',
  'DECOMMISSIONED',
];

export const INSPECTION_RESULTS = ['PASS', 'FAIL', 'NEEDS_SERVICE', 'PENDING'];

export const SERVICE_STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CANCELLED'];

export const SERVICE_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

export const NOTIFICATION_TYPES = [
  'EXPIRY_WARNING',
  'EXPIRED',
  'INSPECTION_DUE',
  'SERVICE_UPDATE',
  'SYSTEM',
];

export const STATUS_COLORS = {
  ACTIVE: 'bg-emerald-100 text-emerald-700 ring-emerald-600/20',
  EXPIRING_SOON: 'bg-amber-100 text-amber-700 ring-amber-600/20',
  EXPIRED: 'bg-red-100 text-red-700 ring-red-600/20',
  UNDER_MAINTENANCE: 'bg-blue-100 text-blue-700 ring-blue-600/20',
  DECOMMISSIONED: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  PASS: 'bg-emerald-100 text-emerald-700',
  FAIL: 'bg-red-100 text-red-700',
  NEEDS_SERVICE: 'bg-amber-100 text-amber-700',
  PENDING: 'bg-slate-100 text-slate-600',
  OPEN: 'bg-blue-100 text-blue-700',
  IN_PROGRESS: 'bg-amber-100 text-amber-700',
  RESOLVED: 'bg-emerald-100 text-emerald-700',
  CANCELLED: 'bg-slate-100 text-slate-600',
  LOW: 'bg-slate-100 text-slate-600',
  MEDIUM: 'bg-blue-100 text-blue-700',
  HIGH: 'bg-amber-100 text-amber-700',
  URGENT: 'bg-red-100 text-red-700',
};

export const formatLabel = (str) =>
  str?.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || '';

export const formatDate = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};
