import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '@services/index';
import { categoryService } from '@services/index';
import { StatusBadge, PriorityBadge, CategoryBadge } from '@components/ui/Badges';
import Pagination from '@components/ui/Pagination';
import { ErrorState, EmptyState, RowSkeleton } from '@components/ui/Feedback';
import { formatRelative } from '@utils/index';
import { STATUS_LABELS, PRIORITY_LABELS } from '@constants';

export default function AdminIssues() {
  const [issues, setIssues] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  useEffect(() => {
    categoryService.getCategories().then(r => setCategories(r.data.categories)).catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const params = { page, limit: 15, sort };
      if (status)   params.status   = status;
      if (priority) params.priority = priority;
      if (category) params.category = category;
      const res = await adminService.getAdminIssues(params);
      setIssues(res.data.issues);
      setPagination(res.pagination);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [page, status, priority, category, sort]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [status, priority, category, sort]);

  return (
    <div>
      <h1 className="page-title mb-1">Manage Issues</h1>
      <p className="text-sm text-gray-500 mb-5">Review, update status, and assign departments.</p>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-5">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input w-auto !py-1.5 text-sm">
          <option value="">All Statuses</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={priority} onChange={(e) => setPriority(e.target.value)} className="input w-auto !py-1.5 text-sm">
          <option value="">All Priorities</option>
          {Object.entries(PRIORITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="input w-auto !py-1.5 text-sm">
          <option value="">All Categories</option>
          {categories.map(c => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="input w-auto !py-1.5 text-sm ml-auto">
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="priority">By Priority</option>
          <option value="most_supported">Most Supported</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-3">{[...Array(8)].map((_, i) => <RowSkeleton key={i} />)}</div>
        ) : error ? (
          <div className="p-5"><ErrorState onRetry={load} /></div>
        ) : issues.length === 0 ? (
          <div className="p-5"><EmptyState title="No issues match these filters" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left bg-gray-50">
                  <th className="px-4 py-2.5 font-medium text-gray-400 text-xs uppercase">Title</th>
                  <th className="px-4 py-2.5 font-medium text-gray-400 text-xs uppercase">Village</th>
                  <th className="px-4 py-2.5 font-medium text-gray-400 text-xs uppercase">Category</th>
                  <th className="px-4 py-2.5 font-medium text-gray-400 text-xs uppercase">Status</th>
                  <th className="px-4 py-2.5 font-medium text-gray-400 text-xs uppercase">Priority</th>
                  <th className="px-4 py-2.5 font-medium text-gray-400 text-xs uppercase">Supports</th>
                  <th className="px-4 py-2.5 font-medium text-gray-400 text-xs uppercase">Reported</th>
                  <th className="px-4 py-2.5"></th>
                </tr>
              </thead>
              <tbody>
                {issues.map(issue => (
                  <tr key={issue._id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-medium text-gray-800 max-w-[220px] truncate">{issue.title}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{issue.village?.name}</td>
                    <td className="px-4 py-3"><CategoryBadge category={issue.category} /></td>
                    <td className="px-4 py-3"><StatusBadge status={issue.status} /></td>
                    <td className="px-4 py-3"><PriorityBadge priority={issue.priority} /></td>
                    <td className="px-4 py-3 text-gray-600 font-medium">{issue.supportCount}</td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{formatRelative(issue.createdAt)}</td>
                    <td className="px-4 py-3">
                      <Link to={`/admin/issues/${issue._id}`} className="btn-secondary btn-sm">Manage</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-5">
          <Pagination currentPage={pagination.currentPage} totalPages={pagination.totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
