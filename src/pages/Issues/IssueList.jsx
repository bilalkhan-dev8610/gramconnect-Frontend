import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import issueService from '@services/issueService';
import { villageService, categoryService } from '@services/index';
import IssueCard from '@components/issues/IssueCard';
import Pagination from '@components/ui/Pagination';
import { IssueCardSkeleton, EmptyState, ErrorState } from '@components/ui/Feedback';
import { useDebounce } from '@hooks/index';
import { SORT_OPTIONS, STATUS_LABELS, PRIORITY_LABELS } from '@constants';

export default function IssueList() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [issues, setIssues]       = useState([]);
  const [pagination, setPagination] = useState(null);
  const [villages, setVillages]   = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(searchInput, 450);

  const page     = Number(searchParams.get('page')) || 1;
  const village  = searchParams.get('village')  || '';
  const category = searchParams.get('category') || '';
  const status   = searchParams.get('status')   || '';
  const priority = searchParams.get('priority') || '';
  const sort     = searchParams.get('sort')     || 'newest';

  // Load filter options once
  useEffect(() => {
    villageService.getVillages({ limit: 100 }).then(r => setVillages(r.data.villages)).catch(() => {});
    categoryService.getCategories().then(r => setCategories(r.data.categories)).catch(() => {});
  }, []);

  // Sync debounced search to URL
  useEffect(() => {
    if (debouncedSearch !== (searchParams.get('search') || '')) {
      updateParam('search', debouncedSearch, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const loadIssues = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const params = { page, limit: 10, sort };
      if (village)  params.village  = village;
      if (category) params.category = category;
      if (status)   params.status   = status;
      if (priority) params.priority = priority;
      if (searchParams.get('search')) params.search = searchParams.get('search');

      const res = await issueService.getIssues(params);
      setIssues(res.data.issues);
      setPagination(res.pagination);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [page, village, category, status, priority, sort, searchParams]);

  useEffect(() => { loadIssues(); }, [loadIssues]);

  const updateParam = (key, value, resetPage = false) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value); else next.delete(key);
    if (resetPage) next.delete('page');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const activeFilters = [
    village  && { key: 'village',  label: `Village: ${villages.find(v => v._id === village)?.name || ''}` },
    category && { key: 'category', label: `Category: ${categories.find(c => c._id === category)?.name || ''}` },
    status   && { key: 'status',   label: `Status: ${STATUS_LABELS[status]}` },
    priority && { key: 'priority', label: `Priority: ${PRIORITY_LABELS[priority]}` },
  ].filter(Boolean);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="page-title">Browse Issues</h1>
        <button onClick={() => setFiltersOpen(o => !o)} className="btn-secondary btn-sm lg:hidden">
          <SlidersHorizontal size={14} /> Filters
        </button>
      </div>

      {/* Search + sort bar */}
      <div className="flex gap-2 mb-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search issues by keyword..."
            className="input pl-9"
          />
        </div>
        <select value={sort} onChange={(e) => updateParam('sort', e.target.value)} className="input w-auto hidden sm:block">
          {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {/* Active filter chips */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {activeFilters.map(f => (
            <button key={f.key} onClick={() => updateParam(f.key, '', true)} className="badge bg-blue-50 text-blue-700 hover:bg-blue-100">
              {f.label} <X size={11} />
            </button>
          ))}
          <button onClick={clearFilters} className="text-xs text-brand-600 hover:underline">Clear all</button>
        </div>
      )}

      <div className="flex gap-6">
        {/* Filter sidebar */}
        <aside className={`w-56 flex-shrink-0 ${filtersOpen ? 'block' : 'hidden'} lg:block`}>
          <div className="card p-4 sticky top-20 space-y-4">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Village</label>
              <select value={village} onChange={(e) => updateParam('village', e.target.value, true)} className="input">
                <option value="">All Villages</option>
                {villages.map(v => <option key={v._id} value={v._id}>{v.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Category</label>
              <select value={category} onChange={(e) => updateParam('category', e.target.value, true)} className="input">
                <option value="">All Categories</option>
                {categories.map(c => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Status</label>
              <select value={status} onChange={(e) => updateParam('status', e.target.value, true)} className="input">
                <option value="">All Statuses</option>
                {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5 block">Priority</label>
              <select value={priority} onChange={(e) => updateParam('priority', e.target.value, true)} className="input">
                <option value="">All Priorities</option>
                {Object.entries(PRIORITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1 min-w-0">
          {!loading && pagination && (
            <p className="text-sm text-gray-400 mb-3">{pagination.totalItems} issues found</p>
          )}

          {loading ? (
            <div className="space-y-3">{[...Array(5)].map((_, i) => <IssueCardSkeleton key={i} />)}</div>
          ) : error ? (
            <ErrorState onRetry={loadIssues} />
          ) : issues.length === 0 ? (
            <EmptyState title="No issues match your filters" description="Try adjusting or clearing your filters." action={<button onClick={clearFilters} className="btn-secondary btn-md">Clear Filters</button>} />
          ) : (
            <>
              <div className="space-y-3">
                {issues.map(issue => <IssueCard key={issue._id} issue={issue} />)}
              </div>
              {pagination && pagination.totalPages > 1 && (
                <div className="mt-6">
                  <Pagination
                    currentPage={pagination.currentPage}
                    totalPages={pagination.totalPages}
                    onPageChange={(p) => updateParam('page', p)}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
