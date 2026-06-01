import { useState } from 'react';
import { CheckCheck, Trash2, Bell } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { usePaginatedData } from '../hooks/usePaginatedData';
import { useAuth } from '../context/AuthContext';
import DataTable from '../components/ui/DataTable';
import Badge from '../components/ui/Badge';
import { SelectInput } from '../components/ui/FormElements';
import { Button } from '../components/ui/FormElements';
import { NOTIFICATION_TYPES, formatDate, formatLabel } from '../lib/constants';
import { isTruthyFlag, dispatchNotificationsUpdated } from '../lib/utils';

export default function NotificationsPage() {
  const { hasRole } = useAuth();
  const [typeFilter, setTypeFilter] = useState('');
  const [readFilter, setReadFilter] = useState('');

  const filters = {};
  if (typeFilter) filters.type = typeFilter;
  if (readFilter !== '') filters.isRead = readFilter;

  const { data, loading, page, setPage, totalPages, total, refetch } = usePaginatedData('/notifications', { filters });

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}`, { isRead: true });
      toast.success('Marked as read');
      dispatchNotificationsUpdated();
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to mark as read');
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/mark-all-read');
      toast.success('All notifications marked as read');
      dispatchNotificationsUpdated();
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to mark all as read');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this notification?')) return;
    try {
      await api.delete(`/notifications/${id}`);
      toast.success('Notification deleted');
      dispatchNotificationsUpdated();
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Notification',
      render: (r) => (
        <div className="flex items-start gap-3">
          <div className={`mt-0.5 rounded-lg p-2 ${isTruthyFlag(r.is_read) ? 'bg-slate-100' : 'bg-brand-100'}`}>
            <Bell className={`h-4 w-4 ${isTruthyFlag(r.is_read) ? 'text-slate-400' : 'text-brand-600'}`} />
          </div>
          <div>
            <p className={`text-sm ${isTruthyFlag(r.is_read) ? 'text-slate-600' : 'font-medium text-slate-900'}`}>{r.title}</p>
            <p className="text-xs text-slate-500 mt-0.5 max-w-md">{r.message}</p>
          </div>
        </div>
      ),
    },
    { key: 'type', label: 'Type', render: (r) => <Badge status={r.type}>{formatLabel(r.type)}</Badge> },
    { key: 'extinguisher_code', label: 'Extinguisher', render: (r) => r.extinguisher_code || '-' },
    { key: 'created_at', label: 'Date', render: (r) => formatDate(r.created_at) },
    {
      key: 'status',
      label: 'Status',
      render: (r) => isTruthyFlag(r.is_read)
        ? <span className="text-xs text-slate-400">Read</span>
        : <span className="text-xs font-medium text-brand-600">Unread</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex gap-1">
          {!isTruthyFlag(r.is_read) && (
            <button
              type="button"
              onClick={() => markAsRead(r.id)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600"
              title="Mark as read"
            >
              <CheckCheck className="h-4 w-4" />
            </button>
          )}
          {hasRole('ADMIN') && (
            <button
              type="button"
              onClick={() => handleDelete(r.id)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
          <p className="text-sm text-slate-500 mt-1">System alerts and expiry warnings</p>
        </div>
        <Button variant="secondary" onClick={markAllRead}>
          <CheckCheck className="h-4 w-4" /> Mark All Read
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <SelectInput
          value={typeFilter}
          onChange={setTypeFilter}
          placeholder="All Types"
          options={NOTIFICATION_TYPES.map((t) => ({ value: t, label: formatLabel(t) }))}
        />
        <SelectInput
          value={readFilter}
          onChange={setReadFilter}
          placeholder="All"
          options={[
            { value: 'false', label: 'Unread' },
            { value: 'true', label: 'Read' },
          ]}
        />
      </div>

      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        page={page}
        totalPages={totalPages}
        total={total}
        onPageChange={setPage}
        emptyTitle="No notifications"
        emptyDescription="Expiry alerts will appear here when extinguishers are due or expired"
      />
    </div>
  );
}
