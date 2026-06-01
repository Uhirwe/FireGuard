import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button, Input, FormField } from '../../components/ui/FormElements';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { ROLE_LABELS } from '../../lib/constants';

const schema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['ADMIN', 'INSPECTOR', 'CUSTOMER_SERVICE_OFFICER']),
});

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: 'CUSTOMER_SERVICE_OFFICER' },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await registerUser(data);
      toast.success('Account created successfully!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-brand-50 p-8">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 shadow-lg shadow-brand-600/30 mb-4">
            <Shield className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Create your account</h1>
          <p className="mt-2 text-sm text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-brand-600 hover:text-brand-700">
              Sign in
            </Link>
          </p>
        </div>

        <div className="glass-card rounded-2xl p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField label="First Name" error={errors.firstName?.message} required>
                <Input {...register('firstName')} placeholder="John" />
              </FormField>
              <FormField label="Last Name" error={errors.lastName?.message} required>
                <Input {...register('lastName')} placeholder="Doe" />
              </FormField>
            </div>

            <FormField label="Email" error={errors.email?.message} required>
              <Input {...register('email')} type="email" placeholder="john@company.com" />
            </FormField>

            <FormField label="Password" error={errors.password?.message} required>
              <Input {...register('password')} type="password" placeholder="Min. 8 characters" />
            </FormField>

            <FormField label="Role" error={errors.role?.message} required>
              <select {...register('role')} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                {Object.entries(ROLE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </FormField>

            <Button type="submit" className="w-full mt-2" disabled={loading}>
              {loading ? <LoadingSpinner size="sm" /> : 'Create Account'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
