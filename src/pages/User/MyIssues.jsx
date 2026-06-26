import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import issueService from '@services/issueService';
import IssueCard from '@components/issues/IssueCard';
import Pagination from '@components/ui/Pagination';
import { IssueCardSkeleton, EmptyState, ErrorState } from '@components/ui/Feedback';
import { STATUS_LABELS } from '@constants';

const TABS = [
  { key: '', label: 'All' },
  { key: 'submitted', label: 'Submitted' },
  { key: 'under_review', label: 'Under Review' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'resolved', label: 'Resolved' },
  { key: 'rejected', label: 'Rejected' },
];

export default function MyIssues() {
  const [issues, setIssues] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [tab, setTab] = useState('');
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const params = { page, limit: 10 };
      if (tab) params.status = tab;
      const res = await issueService.getMyIssues(params);
      setIssues(res.data.issues);
      setPagination(res.pagination);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [page, tab]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [tab]);

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="page-title">My Issues</h1>
        <Link to="/issues/create" className="btn-primary btn-sm">+ Report New Issue</Link>
      </div>

      <div className="flex gap-1 overflow-x-auto no-scrollbar mb-5 border-b border-gray-100">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-3 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition-colors ${
              tab === t.key ? 'border-brand-600 text-brand-700' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <IssueCardSkeleton key={i} />)}</div>
      ) : error ? (
        <ErrorState onRetry={load} />
      ) : issues.length === 0 ? (
        <EmptyState
          title="No issues here yet"
          description={tab ? `You have no issues in "${STATUS_LABELS[tab]}" status.` : "You haven't reported any issues yet."}
          action={<Link to="/issues/create" className="btn-primary btn-md">Report Your First Issue</Link>}
        />
      ) : (
        <>
          <div className="space-y-3">
            {issues.map(issue => <IssueCard key={issue._id} issue={issue} />)}
          </div>
          {pagination && pagination.totalPages > 1 && (
            <div className="mt-6">
              <Pagination currentPage={pagination.currentPage} totalPages={pagination.totalPages} onPageChange={setPage} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
