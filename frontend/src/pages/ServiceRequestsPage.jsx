import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../lib/api';
import { usePaginatedData } from '../hooks/usePaginatedData';
import { useAuth } from '../context/AuthContext';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import SearchInput, { SelectInput } from '../components/ui/FormElements';
import { Button, FormField, Textarea } from '../components/ui/FormElements';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { SERVICE_STATUSES, SERVICE_PRIORITIES, formatDate, formatLabel } from '../lib/constants';

const schema = z.object({
  description: z.string().min(1, 'Description is required'),
  customerId: z.string().optional(),
  extinguisherId: z.string().optional(),
  status: z.enum(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CANCELLED']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  assignedTo: z.string().optional(),
  resolutionNotes: z.string().optional(),
});

export default function ServiceRequestsPage() {
  const { hasRole } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [extinguishers, setExtinguishers] = useState([]);

  const { data, loading, page, setPage, totalPages, total, refetch } = usePaginatedData('/service-requests', {
    search,
    filters: { status: statusFilter },
  });

  useEffect(() => {
    Promise.all([
      api.get('/customers', { params: { limit: 100 } }),
      api.get('/extinguishers', { params: { limit: 100 } }),
    ]).then(([cRes, eRes]) => {
      setCustomers(cRes.data.data || []);
      setExtinguishers(eRes.data.data || []);
    });
  }, []);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  const openCreate = () => {
    setEditing(null);
    reset({ description: '', customerId: '', extinguisherId: '', status: 'OPEN', priority: 'MEDIUM' });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    reset({
      description: item.description,
      customerId: item.customer_id || '',
      extinguisherId: item.extinguisher_id || '',
      status: item.status,
      priority: item.priority,
      assignedTo: item.assigned_to || '',
      resolutionNotes: item.resolution_notes || '',
    });
    setModalOpen(true);
  };

  const onSubmit = async (formData) => {
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        customerId: formData.customerId || null,
        extinguisherId: formData.extinguisherId || null,
        assignedTo: formData.assignedTo || null,
      };
      if (editing) {
        await api.put(`/service-requests/${editing.id}`, payload);
        toast.success('Service request updated');
      } else {
        await api.post('/service-requests', payload);
        toast.success('Service request created');
      }
      setModalOpen(false);
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this service request?')) return;
    try {
      await api.delete(`/service-requests/${id}`);
      toast.success('Service request deleted');
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const columns = [
    { key: 'description', label: 'Description', render: (r) => <span className="max-w-xs truncate block">{r.description}</span> },
    { key: 'customer_name', label: 'Customer', render: (r) => r.customer_name || '-' },
    { key: 'extinguisher_code', label: 'Extinguisher', render: (r) => r.extinguisher_code || '-' },
    { key: 'status', label: 'Status', render: (r) => <Badge status={r.status} /> },
    { key: 'priority', label: 'Priority', render: (r) => <Badge status={r.priority} /> },
    { key: 'created_at', label: 'Created', render: (r) => formatDate(r.created_at) },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex gap-1">
          <button onClick={(e) => { e.stopPropagation(); openEdit(r); }} className="rounded-lg p-1.5 text-slate-400 hover:bg-brand-50 hover:text-brand-600">
            <Pencil className="h-4 w-4" />
          </button>
          {hasRole('ADMIN') && (
            <button onClick={(e) => { e.stopPropagation(); handleDelete(r.id); }} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600">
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
          <h1 className="text-2xl font-bold text-slate-900">Service Requests</h1>
          <p className="text-sm text-slate-500 mt-1">Manage maintenance and service requests</p>
        </div>
        <Button onClick={openCreate}><Plus className="h-4 w-4" /> New Request</Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search requests..." className="max-w-md" />
        <SelectInput
          value={statusFilter}
          onChange={setStatusFilter}
          placeholder="All Statuses"
          options={SERVICE_STATUSES.map((s) => ({ value: s, label: formatLabel(s) }))}
        />
      </div>

      <DataTable columns={columns} data={data} loading={loading} page={page} totalPages={totalPages} total={total} onPageChange={setPage} />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Service Request' : 'New Service Request'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Description" error={errors.description?.message} required>
            <Textarea {...register('description')} rows={3} />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Customer">
              <select {...register('customerId')} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                <option value="">Select customer</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </FormField>
            <FormField label="Extinguisher">
              <select {...register('extinguisherId')} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                <option value="">Select extinguisher</option>
                {extinguishers.map((e) => <option key={e.id} value={e.id}>{e.extinguisher_code}</option>)}
              </select>
            </FormField>
            <FormField label="Status">
              <select {...register('status')} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                {SERVICE_STATUSES.map((s) => <option key={s} value={s}>{formatLabel(s)}</option>)}
              </select>
            </FormField>
            <FormField label="Priority">
              <select {...register('priority')} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                {SERVICE_PRIORITIES.map((p) => <option key={p} value={p}>{formatLabel(p)}</option>)}
              </select>
            </FormField>
          </div>
          {editing && (
            <FormField label="Resolution Notes"><Textarea {...register('resolutionNotes')} /></FormField>
          )}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>{submitting ? <LoadingSpinner size="sm" /> : editing ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
