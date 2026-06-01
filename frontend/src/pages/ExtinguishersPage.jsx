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
import { Button, Input, FormField } from '../components/ui/FormElements';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { EXTINGUISHER_STATUSES, formatDate, formatLabel } from '../lib/constants';

const schema = z.object({
  extinguisherCode: z.string().min(1, 'Code is required'),
  type: z.string().min(1, 'Type is required'),
  capacity: z.string().min(1, 'Capacity is required'),
  expiryDate: z.string().min(1, 'Expiry date is required'),
  customerId: z.string().optional(),
  location: z.string().optional(),
  manufactureDate: z.string().optional(),
  installationDate: z.string().optional(),
  notes: z.string().optional(),
});

export default function ExtinguishersPage() {
  const { hasRole } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [customers, setCustomers] = useState([]);

  const { data, loading, page, setPage, totalPages, total, refetch } = usePaginatedData('/extinguishers', {
    search,
    filters: { status: statusFilter },
  });

  useEffect(() => {
    api.get('/customers', { params: { limit: 100 } }).then(({ data: res }) => setCustomers(res.data || []));
  }, []);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  const openCreate = () => {
    setEditing(null);
    reset({ extinguisherCode: '', type: '', capacity: '', expiryDate: '', customerId: '', location: '', manufactureDate: '', installationDate: '', notes: '' });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    reset({
      extinguisherCode: item.extinguisher_code,
      type: item.type,
      capacity: item.capacity,
      expiryDate: item.expiry_date?.split('T')[0],
      customerId: item.customer_id || '',
      location: item.location || '',
      manufactureDate: item.manufacture_date?.split('T')[0] || '',
      installationDate: item.installation_date?.split('T')[0] || '',
      notes: item.notes || '',
    });
    setModalOpen(true);
  };

  const onSubmit = async (formData) => {
    setSubmitting(true);
    try {
      const payload = { ...formData, customerId: formData.customerId || null };
      if (editing) {
        await api.put(`/extinguishers/${editing.id}`, payload);
        toast.success('Extinguisher updated');
      } else {
        await api.post('/extinguishers', payload);
        toast.success('Extinguisher created');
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
    if (!confirm('Delete this extinguisher?')) return;
    try {
      await api.delete(`/extinguishers/${id}`);
      toast.success('Extinguisher deleted');
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const columns = [
    { key: 'extinguisher_code', label: 'Code', render: (r) => <span className="font-mono font-medium text-brand-700">{r.extinguisher_code}</span> },
    { key: 'type', label: 'Type' },
    { key: 'capacity', label: 'Capacity' },
    { key: 'customer_name', label: 'Customer', render: (r) => r.customer_name || '-' },
    { key: 'location', label: 'Location', render: (r) => r.location || '-' },
    { key: 'expiry_date', label: 'Expiry', render: (r) => formatDate(r.expiry_date) },
    { key: 'status', label: 'Status', render: (r) => <Badge status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex gap-1">
          {hasRole('ADMIN', 'INSPECTOR') && (
            <button onClick={(e) => { e.stopPropagation(); openEdit(r); }} className="rounded-lg p-1.5 text-slate-400 hover:bg-brand-50 hover:text-brand-600">
              <Pencil className="h-4 w-4" />
            </button>
          )}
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
          <h1 className="text-2xl font-bold text-slate-900">Fire Extinguishers</h1>
          <p className="text-sm text-slate-500 mt-1">Track and manage all fire extinguisher assets</p>
        </div>
        {hasRole('ADMIN', 'INSPECTOR', 'CUSTOMER_SERVICE_OFFICER') && (
          <Button onClick={openCreate}><Plus className="h-4 w-4" /> Add Extinguisher</Button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search by code, type, location..." className="max-w-md" />
        <SelectInput
          value={statusFilter}
          onChange={setStatusFilter}
          placeholder="All Statuses"
          options={EXTINGUISHER_STATUSES.map((s) => ({ value: s, label: formatLabel(s) }))}
        />
      </div>

      <DataTable columns={columns} data={data} loading={loading} page={page} totalPages={totalPages} total={total} onPageChange={setPage} />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Extinguisher' : 'Add Extinguisher'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Extinguisher Code" error={errors.extinguisherCode?.message} required>
              <Input {...register('extinguisherCode')} placeholder="FE-001" />
            </FormField>
            <FormField label="Type" error={errors.type?.message} required>
              <Input {...register('type')} placeholder="ABC Dry Chemical" />
            </FormField>
            <FormField label="Capacity" error={errors.capacity?.message} required>
              <Input {...register('capacity')} placeholder="5kg" />
            </FormField>
            <FormField label="Customer">
              <select {...register('customerId')} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                <option value="">Select customer</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </FormField>
            <FormField label="Location"><Input {...register('location')} /></FormField>
            <FormField label="Expiry Date" error={errors.expiryDate?.message} required>
              <Input {...register('expiryDate')} type="date" />
            </FormField>
            <FormField label="Manufacture Date"><Input {...register('manufactureDate')} type="date" /></FormField>
            <FormField label="Installation Date"><Input {...register('installationDate')} type="date" /></FormField>
          </div>
          <FormField label="Notes"><Input {...register('notes')} /></FormField>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>{submitting ? <LoadingSpinner size="sm" /> : editing ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
