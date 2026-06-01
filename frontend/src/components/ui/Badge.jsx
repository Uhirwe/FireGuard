import { STATUS_COLORS, formatLabel } from '../../lib/constants';

export default function Badge({ status, children }) {
  const colorClass = STATUS_COLORS[status] || 'bg-slate-100 text-slate-600';
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${colorClass}`}>
      {children || formatLabel(status)}
    </span>
  );
}
