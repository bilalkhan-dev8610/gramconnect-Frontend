import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { adminService } from '@services/index';
import { RoleBadge } from '@components/ui/Badges';
import Avatar from '@components/ui/Avatar';
import Pagination from '@components/ui/Pagination';
import { ErrorState, EmptyState, RowSkeleton } from '@components/ui/Feedback';
import { useDebounce } from '@hooks/index';
import { formatDateShort } from '@utils/index';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 400);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const params = { page, limit: 15 };
      if (debouncedSearch) params.search = debouncedSearch;
      if (role) params.role = role;
      const res = await adminService.getUsers(params);
      setUsers(res.data.users);
      setPagination(res.pagination);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, role]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [debouncedSearch, role]);

  return (
    <div>
      <h1 className="page-title mb-1">Users</h1>
      <p className="text-sm text-gray-500 mb-5">Manage citizen and admin accounts.</p>

      <div className="flex flex-wrap gap-2 mb-5">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email..." className="input pl-9" />
        </div>
        <select value={role} onChange={(e) => setRole(e.target.value)} className="input w-auto">
          <option value="">All Roles</option>
          <option value="citizen">Citizen</option>
          <option value="village_admin">Village Admin</option>
          <option value="super_admin">Super Admin</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-3">{[...Array(8)].map((_, i) => <RowSkeleton key={i} />)}</div>
        ) : error ? (
          <div className="p-5"><ErrorState onRetry={load} /></div>
        ) : users.length === 0 ? (
          <div className="p-5"><EmptyState title="No users found" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-left">
                  <th className="px-4 py-2.5 font-medium text-gray-400 text-xs uppercase">User</th>
                  <th className="px-4 py-2.5 font-medium text-gray-400 text-xs uppercase">Role</th>
                  <th className="px-4 py-2.5 font-medium text-gray-400 text-xs uppercase">Village</th>
                  <th className="px-4 py-2.5 font-medium text-gray-400 text-xs uppercase">Status</th>
                  <th className="px-4 py-2.5 font-medium text-gray-400 text-xs uppercase">Joined</th>
                  <th className="px-4 py-2.5"></th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} className="border-b border-gray-50 last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar user={u} size="xs" />
                        <div className="min-w-0">
                          <p className="font-medium text-gray-800 truncate">{u.name}</p>
                          <p className="text-xs text-gray-400 truncate">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><RoleBadge role={u.role} /></td>
                    <td className="px-4 py-3 text-xs text-gray-500">{u.village?.name || '—'}</td>
                    <td className="px-4 py-3">
                      {u.isBanned ? (
                        <span className="badge bg-red-100 text-red-700">Banned</span>
                      ) : u.isVerified ? (
                        <span className="badge bg-brand-50 text-brand-700">Active</span>
                      ) : (
                        <span className="badge bg-gray-100 text-gray-500">Unverified</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400">{formatDateShort(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <Link to={`/admin/users/${u._id}`} className="text-brand-600 text-xs font-medium hover:underline no-underline">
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

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-5">
          <Pagination currentPage={pagination.currentPage} totalPages={pagination.totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
