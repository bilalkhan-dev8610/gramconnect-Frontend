import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, FileText, CheckCircle2, TrendingUp } from 'lucide-react';
import { villageService } from '@services/index';
import issueService from '@services/issueService';
import IssueCard from '@components/issues/IssueCard';
import Pagination from '@components/ui/Pagination';
import { IssueCardSkeleton, EmptyState, ErrorState, Spinner } from '@components/ui/Feedback';

export default function VillageDetail() {
  const { id } = useParams();

  const [village, setVillage] = useState(null);
  const [villageLoading, setVillageLoading] = useState(true);
  const [villageError, setVillageError] = useState(false);

  const [issues, setIssues] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [issuesLoading, setIssuesLoading] = useState(true);
  const [page, setPage] = useState(1);

  const loadVillage = useCallback(async () => {
    setVillageLoading(true);
    setVillageError(false);
    try {
      const res = await villageService.getVillage(id);
      setVillage(res.data.village);
    } catch {
      setVillageError(true);
    } finally {
      setVillageLoading(false);
    }
  }, [id]);

  const loadIssues = useCallback(async () => {
    setIssuesLoading(true);
    try {
      const res = await issueService.getIssues({ village: id, page, limit: 9, sort: 'newest' });
      setIssues(res.data.issues);
      setPagination(res.pagination);
    } catch {
      // silent
    } finally {
      setIssuesLoading(false);
    }
  }, [id, page]);

  useEffect(() => { loadVillage(); }, [loadVillage]);
  useEffect(() => { loadIssues(); }, [loadIssues]);

  if (villageLoading) return <div className="flex justify-center py-20"><Spinner size={32} /></div>;
  if (villageError || !village) return <ErrorState message="This village could not be found." onRetry={loadVillage} />;

  const rate = village.totalIssues > 0 ? Math.round((village.resolvedIssues / village.totalIssues) * 100) : 0;

  return (
    <div>
      <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-4">
        <Link to="/villages" className="text-brand-600 no-underline hover:underline">Villages</Link>
        <span>/</span>
        <span>{village.name}</span>
      </div>

      <div className="card p-6 mb-6">
        <h1 className="text-xl font-bold text-gray-900 mb-1">{village.name}</h1>
        <p className="text-sm text-gray-400 flex items-center gap-1 mb-5">
          <MapPin size={13} /> {village.district}, {village.state} {village.pincode && `— ${village.pincode}`}
        </p>
        {village.description && <p className="text-sm text-gray-600 mb-5">{village.description}</p>}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-gray-50 rounded-xl p-3 text-center">
            <FileText size={16} className="mx-auto text-gray-400 mb-1" />
            <p className="text-lg font-bold text-gray-800">{village.totalIssues || 0}</p>
            <p className="text-xs text-gray-400">Total Issues</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-3 text-center">
            <TrendingUp size={16} className="mx-auto text-gray-400 mb-1" />
            <p className="text-lg font-bold text-gray-800">{village.openIssues || 0}</p>
            <p className="text-xs text-gray-400">Open</p>
          </div>
          <div className="bg-brand-50 rounded-xl p-3 text-center">
            <CheckCircle2 size={16} className="mx-auto text-brand-500 mb-1" />
            <p className="text-lg font-bold text-brand-700">{village.resolvedIssues || 0}</p>
            <p className="text-xs text-brand-500">Resolved</p>
          </div>
          <div className="bg-brand-50 rounded-xl p-3 text-center">
            <p className="text-lg font-bold text-brand-700">{rate}%</p>
            <p className="text-xs text-brand-500">Resolution Rate</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="section-title">Issues in {village.name}</h2>
        <Link to={`/issues/create`} className="btn-primary btn-sm">+ Report Issue</Link>
      </div>

      {issuesLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <IssueCardSkeleton key={i} />)}
        </div>
      ) : issues.length === 0 ? (
        <EmptyState title="No issues reported yet" description={`Be the first to report an issue in ${village.name}.`} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
