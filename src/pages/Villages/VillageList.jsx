import { useEffect, useState, useCallback } from 'react';
import { Search } from 'lucide-react';
import { villageService } from '@services/index';
import VillageCard from '@components/villages/VillageCard';
import Pagination from '@components/ui/Pagination';
import { CardSkeleton, EmptyState, ErrorState } from '@components/ui/Feedback';
import { useDebounce } from '@hooks/index';

export default function VillageList() {
  const [villages, setVillages] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 400);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const params = { page, limit: 12 };
      if (debouncedSearch) params.search = debouncedSearch;
      const res = await villageService.getVillages(params);
      setVillages(res.data.villages);
      setPagination(res.pagination);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [debouncedSearch]);

  return (
    <div>
      <h1 className="page-title mb-1">Villages</h1>
      <p className="text-sm text-gray-500 mb-5">Browse all participating villages and their issue resolution progress.</p>

      <div className="relative max-w-sm mb-6">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by village or district..."
          className="input pl-9"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <CardSkeleton key={i} className="h-36" />)}
        </div>
      ) : error ? (
        <ErrorState onRetry={load} />
      ) : villages.length === 0 ? (
        <EmptyState title="No villages found" description="Try a different search term." />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {villages.map(v => <VillageCard key={v._id} village={v} />)}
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
