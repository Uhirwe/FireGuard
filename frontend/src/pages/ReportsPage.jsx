import { useState, useEffect, useCallback } from 'react';
import { FileText, Calendar, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import DataTable from '../components/ui/DataTable';
import Badge from '../components/ui/Badge';
import { Button, Input, FormField } from '../components/ui/FormElements';
import { PageLoader } from '../components/ui/LoadingSpinner';
import { formatDate, formatLabel } from '../lib/constants';

const PIE_COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#64748b'];

const tabs = [
  { id: 'expired', label: 'Expired Extinguishers', needsDates: true, isChart: false },
  { id: 'expiring', label: 'Expiring Soon', needsDates: false, isChart: false },
  { id: 'inspections', label: 'Inspection Report', needsDates: true, isChart: true },
  { id: 'services', label: 'Service Report', needsDates: true, isChart: true },
  { id: 'notifications', label: 'Notification Report', needsDates: true, isChart: true },
  { id: 'audit', label: 'Audit Logs', needsDates: false, isChart: false, adminOnly: true },
];

export default function ReportsPage() {
  const { hasRole } = useAuth();
  const [activeTab, setActiveTab] = useState('expired');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [auditPage, setAuditPage] = useState(1);
  const [auditTotalPages, setAuditTotalPages] = useState(1);
  const [auditTotal, setAuditTotal] = useState(0);

  useEffect(() => {
    const today = new Date();
    const ninetyDaysAgo = new Date(today);
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    setEndDate(today.toISOString().split('T')[0]);
    setStartDate(ninetyDaysAgo.toISOString().split('T')[0]);
  }, []);

  const currentTab = tabs.find((t) => t.id === activeTab);
  const visibleTabs = tabs.filter((t) => !t.adminOnly || hasRole('ADMIN'));

  const fetchReport = useCallback(async () => {
    const tab = tabs.find((t) => t.id === activeTab);
    if (tab?.needsDates && (!startDate || !endDate)) return;

    setLoading(true);
    try {
      let res;
      switch (activeTab) {
        case 'expired':
          res = await api.get('/reports/expired', { params: { startDate, endDate } });
          setData(res.data.data || []);
          setChartData([]);
          break;
        case 'expiring':
          res = await api.get('/reports/expiring-soon');
          setData(res.data.data || []);
          setChartData([]);
          break;
        case 'inspections':
          res = await api.get('/reports/inspections', { params: { startDate, endDate } });
          setChartData(
            (res.data.data || []).map((d) => ({ name: formatLabel(d.result), value: Number(d.count) }))
          );
          setData([]);
          break;
        case 'services':
          res = await api.get('/reports/services', { params: { startDate, endDate } });
          setChartData(
            (res.data.data || []).map((d) => ({
              name: `${formatLabel(d.status)} (${formatLabel(d.priority)})`,
              value: Number(d.count),
            }))
          );
          setData([]);
          break;
        case 'notifications':
          res = await api.get('/reports/notifications', { params: { startDate, endDate } });
          setChartData(
            (res.data.data || []).map((d) => ({ name: formatLabel(d.type), value: Number(d.count) }))
          );
          setData([]);
          break;
        case 'audit':
          res = await api.get('/reports/audit-logs', { params: { page: auditPage, limit: 20 } });
          setData(res.data.data || []);
          setAuditTotalPages(res.data.totalPages || 1);
          setAuditTotal(res.data.total || 0);
          setChartData([]);
          break;
        default:
          break;
      }
    } catch (err) {
      setData([]);
      setChartData([]);
      toast.error(err.response?.data?.message || 'Failed to generate report');
    } finally {
      setLoading(false);
    }
  }, [activeTab, startDate, endDate, auditPage]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const expiredColumns = [
    { key: 'extinguisher_code', label: 'Code', render: (r) => <span className="font-mono font-medium">{r.extinguisher_code}</span> },
    { key: 'type', label: 'Type', render: (r) => r.type || r.extinguisher_type || '-' },
    { key: 'customer_name', label: 'Customer' },
    { key: 'expiry_date', label: 'Expired On', render: (r) => formatDate(r.expiry_date) },
    { key: 'status', label: 'Status', render: (r) => <Badge status={r.status} /> },
  ];

  const expiringColumns = [
    { key: 'extinguisher_code', label: 'Code', render: (r) => <span className="font-mono font-medium">{r.extinguisher_code}</span> },
    { key: 'type', label: 'Type', render: (r) => r.type || r.extinguisher_type || '-' },
    { key: 'customer_name', label: 'Customer' },
    { key: 'expiry_date', label: 'Expires', render: (r) => formatDate(r.expiry_date) },
    { key: 'days_until_expiry', label: 'Days Left', render: (r) => <span className="text-amber-600 font-medium">{r.days_until_expiry} days</span> },
  ];

  const auditColumns = [
    { key: 'created_at', label: 'Timestamp', render: (r) => new Date(r.created_at).toLocaleString() },
    { key: 'user_email', label: 'User', render: (r) => r.user_email || 'System' },
    { key: 'action', label: 'Action', render: (r) => <span className="text-xs font-medium text-slate-700">{r.action}</span> },
    { key: 'entity_type', label: 'Entity' },
    { key: 'entity_id', label: 'Entity ID', render: (r) => (r.entity_id ? `${String(r.entity_id).slice(0, 8)}...` : '-') },
  ];

  const tableColumns =
    activeTab === 'expired' ? expiredColumns
    : activeTab === 'expiring' ? expiringColumns
    : activeTab === 'audit' ? auditColumns
    : [];

  const isChartTab = currentTab?.isChart;
  const showDateFilter = currentTab?.needsDates;

  const renderContent = () => {
    if (loading) return <PageLoader />;

    if (isChartTab) {
      if (chartData.length === 0) {
        return (
          <div className="glass-card rounded-2xl p-12 text-center">
            <FileText className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 font-medium">No data for this date range</p>
            <p className="text-sm text-slate-400 mt-1">Try widening the start and end dates</p>
          </div>
        );
      }
      return (
        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <FileText className="h-5 w-5 text-brand-600" />
            {currentTab?.label}
          </h3>
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                outerRadius={120}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {chartData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      );
    }

    if (tableColumns.length > 0) {
      return (
        <DataTable
          columns={tableColumns}
          data={data}
          loading={false}
          page={activeTab === 'audit' ? auditPage : 1}
          totalPages={activeTab === 'audit' ? auditTotalPages : 1}
          total={activeTab === 'audit' ? auditTotal : data.length}
          onPageChange={activeTab === 'audit' ? setAuditPage : undefined}
          emptyTitle="No records found"
          emptyDescription="No data matches this report criteria"
        />
      );
    }

    return null;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reports & Analytics</h1>
          <p className="text-sm text-slate-500 mt-1">Generate compliance and operational reports</p>
        </div>
        <Button variant="secondary" onClick={fetchReport} disabled={loading}>
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {visibleTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => { setActiveTab(tab.id); setAuditPage(1); }}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-brand-600 text-white shadow-sm shadow-brand-600/25'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {showDateFilter && (
        <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row items-end gap-4">
          <FormField label="Start Date">
            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </FormField>
          <FormField label="End Date">
            <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </FormField>
          <Button onClick={fetchReport} disabled={loading}>
            <Calendar className="h-4 w-4" /> Generate Report
          </Button>
        </div>
      )}

      {!showDateFilter && activeTab === 'expiring' && (
        <p className="text-sm text-slate-500">Showing all extinguishers currently marked as expiring soon.</p>
      )}

      {renderContent()}
    </div>
  );
}
