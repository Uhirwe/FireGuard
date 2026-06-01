import { useState, useEffect } from 'react';
import {
  Users,
  Flame,
  ClipboardCheck,
  Wrench,
  AlertTriangle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import api from '../lib/api';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import { PageLoader } from '../components/ui/LoadingSpinner';
import { formatDate } from '../lib/constants';

const PIE_COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#64748b'];

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats')
      .then(({ data }) => setStats(data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;
  if (!stats) return null;

  const { summary, extinguisherStatus, serviceRequestStatus, recentInspections, expiringSoon, charts } = stats;

  const statusChartData = extinguisherStatus?.map((s) => ({
    name: s.status.replace(/_/g, ' '),
    value: s.count,
  })) || [];

  const serviceChartData = serviceRequestStatus?.map((s) => ({
    name: s.status.replace(/_/g, ' '),
    count: s.count,
  })) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Overview of your fire safety management system</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard title="Total Customers" value={summary.customers} icon={Users} color="brand" />
        <StatCard title="Fire Extinguishers" value={summary.extinguishers} icon={Flame} color="emerald" />
        <StatCard title="Inspections" value={summary.inspections} icon={ClipboardCheck} color="violet" />
        <StatCard title="Service Requests" value={summary.serviceRequests} icon={Wrench} color="amber" />
        <StatCard
          title="Expiring Soon"
          value={summary.expiringSoon}
          icon={AlertTriangle}
          color="red"
          subtitle={`${summary.unreadNotifications} unread notifications`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-base font-semibold text-slate-900 mb-4">Extinguisher Status Distribution</h3>
          {statusChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={statusChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {statusChartData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-slate-400 text-center py-12">No data available</p>
          )}
        </div>

        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-base font-semibold text-slate-900 mb-4">Service Request Status</h3>
          {serviceChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={serviceChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-slate-400 text-center py-12">No data available</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-base font-semibold text-slate-900 mb-4">Monthly Inspections</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={charts.monthlyInspections || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-base font-semibold text-slate-900 mb-4">Monthly Service Requests</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={charts.monthlyServices || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="count" stroke="#f59e0b" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-base font-semibold text-slate-900 mb-4">Recent Inspections</h3>
          <div className="space-y-3">
            {recentInspections?.length ? recentInspections.map((insp) => (
              <div key={insp.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-slate-900">{insp.extinguisher_code}</p>
                  <p className="text-xs text-slate-500">{formatDate(insp.inspection_date)}</p>
                </div>
                <Badge status={insp.result} />
              </div>
            )) : (
              <p className="text-sm text-slate-400 text-center py-6">No recent inspections</p>
            )}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-base font-semibold text-slate-900 mb-4">Expiring Soon</h3>
          <div className="space-y-3">
            {expiringSoon?.length ? expiringSoon.map((ext) => (
              <div key={ext.id} className="flex items-center justify-between rounded-xl bg-amber-50/50 border border-amber-100 px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-slate-900">{ext.extinguisher_code}</p>
                  <p className="text-xs text-slate-500">{ext.customer_name || 'No customer'}</p>
                </div>
                <div className="text-right">
                  <Badge status="EXPIRING_SOON" />
                  <p className="text-xs text-amber-600 mt-1">{formatDate(ext.expiry_date)}</p>
                </div>
              </div>
            )) : (
              <p className="text-sm text-slate-400 text-center py-6">No extinguishers expiring soon</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
