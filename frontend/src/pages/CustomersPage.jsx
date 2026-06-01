import { useState } from 'react';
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
import SearchInput from '../components/ui/FormElements';
import { Button, Input, FormField } from '../components/ui/FormElements';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zipCode: z.string().optional(),
  contactPerson: z.string().optional(),
});

export default function CustomersPage() {
  const { hasRole } = useAuth();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { data, loading, page, setPage, totalPages, total, refetch } = usePaginatedData('/customers', { search });

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  const openCreate = () => {
    setEditing(null);
    reset({ name: '', email: '', phone: '', address: '', city: '', state: '', zipCode: '', contactPerson: '' });
    setModalOpen(true);
  };

  const openEdit = (customer) => {
    setEditing(customer);
    reset({
      name: customer.name,
      email: customer.email || '',
      phone: customer.phone || '',
      address: customer.address || '',
      city: customer.city || '',
      state: customer.state || '',
      zipCode: customer.zip_code || '',
      contactPerson: customer.contact_person || '',
    });
    setModalOpen(true);
  };

  const onSubmit = async (formData) => {
    setSubmitting(true);
    try {
      if (editing) {
        await api.put(`/customers/${editing.id}`, formData);
        toast.success('Customer updated');
      } else {
        await api.post('/customers', formData);
        toast.success('Customer created');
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
    if (!confirm('Deactivate this customer?')) return;
    try {
      await api.delete(`/customers/${id}`);
      toast.success('Customer deactivated');
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const columns = [
    { key: 'name', label: 'Name', render: (r) => <span className="font-medium text-slate-900">{r.name}</span> },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'contact_person', label: 'Contact Person' },
    { key: 'city', label: 'City' },
    { key: 'extinguisher_count', label: 'Extinguishers', render: (r) => r.extinguisher_count || 0 },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => hasRole('ADMIN', 'CUSTOMER_SERVICE_OFFICER') && (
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
          <h1 className="text-2xl font-bold text-slate-900">Customers</h1>
          <p className="text-sm text-slate-500 mt-1">Manage customer accounts and contacts</p>
        </div>
        {hasRole('ADMIN', 'CUSTOMER_SERVICE_OFFICER') && (
          <Button onClick={openCreate}><Plus className="h-4 w-4" /> Add Customer</Button>
        )}
      </div>

      <SearchInput value={search} onChange={setSearch} placeholder="Search customers..." className="max-w-md" />

      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        page={page}
        totalPages={totalPages}
        total={total}
        onPageChange={setPage}
        emptyTitle="No customers found"
        emptyDescription="Add your first customer to get started"
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Customer' : 'Add Customer'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Company Name" error={errors.name?.message} required>
              <Input {...register('name')} />
            </FormField>
            <FormField label="Contact Person" error={errors.contactPerson?.message}>
              <Input {...register('contactPerson')} />
            </FormField>
            <FormField label="Email" error={errors.email?.message}>
              <Input {...register('email')} type="email" />
            </FormField>
            <FormField label="Phone" error={errors.phone?.message}>
              <Input {...register('phone')} />
            </FormField>
            <FormField label="Address" error={errors.address?.message} className="sm:col-span-2">
              <Input {...register('address')} />
            </FormField>
            <FormField label="City" error={errors.city?.message}>
              <Input {...register('city')} />
            </FormField>
            <FormField label="State" error={errors.state?.message}>
              <Input {...register('state')} />
            </FormField>
            <FormField label="Zip Code" error={errors.zipCode?.message}>
              <Input {...register('zipCode')} />
            </FormField>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? <LoadingSpinner size="sm" /> : editing ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
