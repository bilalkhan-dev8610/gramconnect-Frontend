import { useEffect, useState } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { adminService } from '@services/index';
import { Spinner, ErrorState } from '@components/ui/Feedback';
import { formatDateShort } from '@utils/index';

const PIE_COLORS = ['#6366f1', '#f59e0b', '#3b82f6', '#22c55e', '#6b7280', '#ef4444'];
const RANGES = [
  { label: '7 Days', value: 7 },
  { label: '30 Days', value: 30 },
  { label: '90 Days', value: 90 },
];

export default function Analytics() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await adminService.getAnalytics({ days });
      setData(res.data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [days]);

  if (loading && !data) return <div className="flex justify-center py-20"><Spinner size={32} /></div>;
  if (error || !data) return <ErrorState onRetry={load} />;

  const { statusStats, categoryStats, dailyTrend, topVillages, avgResolutionDays, resolutionRate, totalIssues } = data;

  const pieData = statusStats.map(s => ({ name: s.status.replace('_', ' '), value: s.count }));
  const trendData = dailyTrend.map(d => ({ ...d, dateLabel: formatDateShort(d.date) }));

  return (
    <div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div>
          <h1 className="page-title">Platform Analytics</h1>
          <p className="text-sm text-gray-500">Insights across all villages and categories.</p>
        </div>
        <div className="flex gap-1.5">
          {RANGES.map(r => (
            <button
              key={r.value}
              onClick={() => setDays(r.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                days === r.value ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Top stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total Issues', value: totalIssues || 0, bg: 'bg-blue-50', color: 'text-blue-700' },
          { label: 'Resolution Rate', value: `${resolutionRate}%`, bg: 'bg-brand-50', color: 'text-brand-700' },
          { label: 'Avg. Resolution', value: avgResolutionDays ? `${avgResolutionDays}d` : '—', bg: 'bg-amber-50', color: 'text-amber-700' },
          { label: 'Villages Tracked', value: topVillages.length, bg: 'bg-purple-50', color: 'text-purple-700' },
        ].map(c => (
          <div key={c.label} className={`rounded-xl p-4 ${c.bg}`}>
            <p className={`text-xl font-bold ${c.color}`}>{c.value}</p>
            <p className={`text-xs ${c.color} opacity-80`}>{c.label}</p>
          </div>
        ))}
      </div>

      {/* Trend line chart */}
      <div className="card p-5 mb-5">
        <h3 className="section-title mb-4">Issues Over Time (Last {days} Days)</h3>
        {trendData.length === 0 ? (
          <p className="text-sm text-gray-400">No data for this period.</p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="dateLabel" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line type="monotone" dataKey="count" name="Reported" stroke="#16a34a" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="resolved" name="Resolved" stroke="#3b82f6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Top villages */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Top Villages by Issue Count</h3>
          {topVillages.length === 0 ? (
            <p className="text-sm text-gray-400">No data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={topVillages} layout="vertical" margin={{ left: 10 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="villageName" type="category" width={90} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#16a34a" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Status distribution */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Status Distribution</h3>
          {pieData.length === 0 ? (
            <p className="text-sm text-gray-400">No data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={2}>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Category breakdown table */}
      <div className="card p-5 mt-5">
        <h3 className="section-title mb-4">Category Breakdown</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left">
                <th className="py-2 font-medium text-gray-400 text-xs uppercase">Category</th>
                <th className="py-2 font-medium text-gray-400 text-xs uppercase">Total</th>
                <th className="py-2 font-medium text-gray-400 text-xs uppercase">Resolved</th>
                <th className="py-2 font-medium text-gray-400 text-xs uppercase">Rate</th>
              </tr>
            </thead>
            <tbody>
              {categoryStats.map(c => (
                <tr key={c.categoryName} className="border-b border-gray-50 last:border-0">
                  <td className="py-2.5 font-medium text-gray-700">{c.categoryIcon} {c.categoryName}</td>
                  <td className="py-2.5">{c.count}</td>
                  <td className="py-2.5 text-brand-600 font-medium">{c.resolved}</td>
                  <td className="py-2.5">{c.count ? Math.round((c.resolved / c.count) * 100) : 0}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
