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
import { Button, Input, FormField, Textarea } from '../components/ui/FormElements';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { INSPECTION_RESULTS, formatDate, formatLabel } from '../lib/constants';

const schema = z.object({
  extinguisherId: z.string().min(1, 'Extinguisher is required'),
  inspectionDate: z.string().min(1, 'Date is required'),
  result: z.enum(['PASS', 'FAIL', 'NEEDS_SERVICE', 'PENDING']),
  notes: z.string().optional(),
  nextInspectionDate: z.string().optional(),
});

export default function InspectionsPage() {
  const { hasRole } = useAuth();
  const [search, setSearch] = useState('');
  const [resultFilter, setResultFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [extinguishers, setExtinguishers] = useState([]);

  const { data, loading, page, setPage, totalPages, total, refetch } = usePaginatedData('/inspections', {
    search,
    filters: { result: resultFilter },
  });

  useEffect(() => {
    api.get('/extinguishers', { params: { limit: 100 } }).then(({ data: res }) => setExtinguishers(res.data || []));
  }, []);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  const openCreate = () => {
    setEditing(null);
    reset({ extinguisherId: '', inspectionDate: new Date().toISOString().split('T')[0], result: 'PENDING', notes: '', nextInspectionDate: '' });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    reset({
      extinguisherId: item.extinguisher_id,
      inspectionDate: item.inspection_date?.split('T')[0],
      result: item.result,
      notes: item.notes || '',
      nextInspectionDate: item.next_inspection_date?.split('T')[0] || '',
    });
    setModalOpen(true);
  };

  const onSubmit = async (formData) => {
    setSubmitting(true);
    try {
      if (editing) {
        await api.put(`/inspections/${editing.id}`, formData);
        toast.success('Inspection updated');
      } else {
        await api.post('/inspections', formData);
        toast.success('Inspection recorded');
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
    if (!confirm('Delete this inspection record?')) return;
    try {
      await api.delete(`/inspections/${id}`);
      toast.success('Inspection deleted');
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const columns = [
    { key: 'extinguisher_code', label: 'Extinguisher', render: (r) => <span className="font-mono font-medium">{r.extinguisher_code}</span> },
    { key: 'extinguisher_type', label: 'Type' },
    { key: 'inspection_date', label: 'Date', render: (r) => formatDate(r.inspection_date) },
    { key: 'result', label: 'Result', render: (r) => <Badge status={r.result} /> },
    {
      key: 'inspector',
      label: 'Inspector',
      render: (r) => r.inspector_first_name ? `${r.inspector_first_name} ${r.inspector_last_name}` : '-',
    },
    { key: 'next_inspection_date', label: 'Next Due', render: (r) => formatDate(r.next_inspection_date) },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => hasRole('ADMIN', 'INSPECTOR') && (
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
          <h1 className="text-2xl font-bold text-slate-900">Inspections</h1>
          <p className="text-sm text-slate-500 mt-1">Record and track fire extinguisher inspections</p>
        </div>
        {hasRole('ADMIN', 'INSPECTOR') && (
          <Button onClick={openCreate}><Plus className="h-4 w-4" /> New Inspection</Button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search inspections..." className="max-w-md" />
        <SelectInput
          value={resultFilter}
          onChange={setResultFilter}
          placeholder="All Results"
          options={INSPECTION_RESULTS.map((r) => ({ value: r, label: formatLabel(r) }))}
        />
      </div>

      <DataTable columns={columns} data={data} loading={loading} page={page} totalPages={totalPages} total={total} onPageChange={setPage} />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Inspection' : 'New Inspection'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Fire Extinguisher" error={errors.extinguisherId?.message} required>
            <select {...register('extinguisherId')} disabled={!!editing} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
              <option value="">Select extinguisher</option>
              {extinguishers.map((e) => <option key={e.id} value={e.id}>{e.extinguisher_code} - {e.type}</option>)}
            </select>
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Inspection Date" error={errors.inspectionDate?.message} required>
              <Input {...register('inspectionDate')} type="date" />
            </FormField>
            <FormField label="Result" error={errors.result?.message} required>
              <select {...register('result')} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                {INSPECTION_RESULTS.map((r) => <option key={r} value={r}>{formatLabel(r)}</option>)}
              </select>
            </FormField>
            <FormField label="Next Inspection Date">
              <Input {...register('nextInspectionDate')} type="date" />
            </FormField>
          </div>
          <FormField label="Notes"><Textarea {...register('notes')} /></FormField>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>{submitting ? <LoadingSpinner size="sm" /> : editing ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
