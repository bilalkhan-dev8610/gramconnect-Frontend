import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, Wrench, CheckCircle2, Users, Map } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { adminService } from '@services/index';
import { useAuthStore } from '@store/authStore';
import { StatusBadge, PriorityBadge, CategoryBadge } from '@components/ui/Badges';
import { Spinner, ErrorState, EmptyState } from '@components/ui/Feedback';
import { formatRelative } from '@utils/index';

const PIE_COLORS = ['#6366f1', '#f59e0b', '#3b82f6', '#22c55e', '#6b7280', '#ef4444'];

export default function Dashboard() {
  const user = useAuthStore(s => s.user);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await adminService.getDashboard();
      setData(res.data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <div className="flex justify-center py-20"><Spinner size={32} /></div>;
  if (error || !data) return <ErrorState onRetry={load} />;

  const { stats, recentIssues, categoryStats } = data;
  const isSuperAdmin = user?.role === 'super_admin';

  const pieData = [
    { name: 'Submitted', value: stats.submitted || 0 },
    { name: 'Under Review', value: stats.under_review || 0 },
    { name: 'In Progress', value: stats.in_progress || 0 },
    { name: 'Resolved', value: stats.resolved || 0 },
    { name: 'Closed', value: stats.closed || 0 },
    { name: 'Rejected', value: stats.rejected || 0 },
  ].filter(d => d.value > 0);

  const barData = categoryStats.map(c => ({ name: c.categoryName, count: c.count, resolved: c.resolved }));

  const cards = [
    { label: 'Total Issues', value: stats.totalIssues || 0, icon: FileText, bg: 'bg-blue-50', color: 'text-blue-700' },
    { label: 'Submitted', value: stats.submitted || 0, icon: Clock, bg: 'bg-indigo-50', color: 'text-indigo-700' },
    { label: 'In Progress', value: stats.in_progress || 0, icon: Wrench, bg: 'bg-amber-50', color: 'text-amber-700' },
    { label: 'Resolved', value: stats.resolved || 0, icon: CheckCircle2, bg: 'bg-brand-50', color: 'text-brand-700' },
  ];
  if (isSuperAdmin) {
    cards.push({ label: 'Total Users', value: stats.totalUsers || 0, icon: Users, bg: 'bg-purple-50', color: 'text-purple-700' });
    cards.push({ label: 'Villages', value: stats.totalVillages || 0, icon: Map, bg: 'bg-rose-50', color: 'text-rose-700' });
  }

  return (
    <div>
      <h1 className="page-title mb-1">Dashboard</h1>
      <p className="text-sm text-gray-500 mb-6">
        {isSuperAdmin ? 'Platform-wide overview' : 'Overview for your village'}
      </p>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        {cards.map(c => (
          <div key={c.label} className={`rounded-xl p-4 ${c.bg}`}>
            <c.icon size={18} className={c.color} />
            <p className={`text-xl font-bold mt-2 ${c.color}`}>{c.value}</p>
            <p className={`text-xs ${c.color} opacity-80`}>{c.label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div className="card p-5">
          <h3 className="section-title mb-4">Issues by Category</h3>
          {barData.length === 0 ? <p className="text-sm text-gray-400">No data yet.</p> : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={barData} layout="vertical" margin={{ left: 10 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={110} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#16a34a" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card p-5">
          <h3 className="section-title mb-4">Status Distribution</h3>
          {pieData.length === 0 ? <p className="text-sm text-gray-400">No data yet.</p> : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2}>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent issues table */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title">Recent Issues</h3>
          <Link to="/admin/issues" className="text-sm text-brand-600 hover:underline no-underline">View All →</Link>
        </div>

        {recentIssues.length === 0 ? (
          <EmptyState title="No issues yet" />
        ) : (
          <div className="overflow-x-auto -mx-5">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left">
                  <th className="px-5 py-2 font-medium text-gray-400 text-xs uppercase">Title</th>
                  <th className="px-5 py-2 font-medium text-gray-400 text-xs uppercase">Category</th>
                  <th className="px-5 py-2 font-medium text-gray-400 text-xs uppercase">Status</th>
                  <th className="px-5 py-2 font-medium text-gray-400 text-xs uppercase">Priority</th>
                  <th className="px-5 py-2 font-medium text-gray-400 text-xs uppercase">Reported</th>
                  <th className="px-5 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {recentIssues.map(issue => (
                  <tr key={issue._id} className="border-b border-gray-50 last:border-0">
                    <td className="px-5 py-3 font-medium text-gray-800 max-w-[200px] truncate">{issue.title}</td>
                    <td className="px-5 py-3"><CategoryBadge category={issue.category} /></td>
                    <td className="px-5 py-3"><StatusBadge status={issue.status} /></td>
                    <td className="px-5 py-3"><PriorityBadge priority={issue.priority} /></td>
                    <td className="px-5 py-3 text-gray-400 text-xs">{formatRelative(issue.createdAt)}</td>
                    <td className="px-5 py-3">
                      <Link to={`/admin/issues/${issue._id}`} className="text-brand-600 text-xs font-medium hover:underline no-underline">
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
