import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Mail, Phone, Calendar, FileText, CheckCircle2 } from 'lucide-react';
import { adminService } from '@services/index';
import { villageService } from '@services/index';
import Avatar from '@components/ui/Avatar';
import { RoleBadge } from '@components/ui/Badges';
import Button from '@components/ui/Button';
import Modal from '@components/ui/Modal';
import { LabeledSelect, LabeledTextarea } from '@components/ui/FormFields';
import { Spinner, ErrorState } from '@components/ui/Feedback';
import { formatDate } from '@utils/index';

export default function AdminUserDetail() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [banModalOpen, setBanModalOpen] = useState(false);
  const [banReason, setBanReason] = useState('');
  const [banning, setBanning] = useState(false);

  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [newRole, setNewRole] = useState('');
  const [newVillage, setNewVillage] = useState('');
  const [villages, setVillages] = useState([]);
  const [changingRole, setChangingRole] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await adminService.getUser(id);
      setUser(res.data.user);
      setNewRole(res.data.user.role);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const openRoleModal = async () => {
    setRoleModalOpen(true);
    if (villages.length === 0) {
      villageService.getVillages({ limit: 100 }).then(r => setVillages(r.data.villages)).catch(() => {});
    }
  };

  const handleBanToggle = async (ban) => {
    if (ban) { setBanModalOpen(true); return; }
    setBanning(true);
    try {
      const res = await adminService.banUser(id, { isBanned: false });
      setUser(res.data.user);
      toast.success('User unbanned.');
    } catch (err) {
      toast.error(err.message || 'Could not unban user.');
    } finally {
      setBanning(false);
    }
  };

  const confirmBan = async () => {
    if (!banReason.trim()) { toast.error('Please provide a ban reason.'); return; }
    setBanning(true);
    try {
      const res = await adminService.banUser(id, { isBanned: true, banReason: banReason.trim() });
      setUser(res.data.user);
      toast.success('User banned.');
      setBanModalOpen(false);
      setBanReason('');
    } catch (err) {
      toast.error(err.message || 'Could not ban user.');
    } finally {
      setBanning(false);
    }
  };

  const handleRoleChange = async () => {
    if (newRole === 'village_admin' && !newVillage) {
      toast.error('Please select a village for the village admin.');
      return;
    }
    setChangingRole(true);
    try {
      const res = await adminService.changeUserRole(id, { role: newRole, village: newVillage || undefined });
      setUser(res.data.user);
      toast.success('Role updated.');
      setRoleModalOpen(false);
    } catch (err) {
      toast.error(err.message || 'Could not change role.');
    } finally {
      setChangingRole(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner size={32} /></div>;
  if (error || !user) return <ErrorState message="This user could not be found." onRetry={load} />;

  return (
    <div className="max-w-2xl">
      <Link to="/admin/users" className="text-sm text-gray-400 hover:text-brand-600 no-underline mb-3 inline-block">← Back to Users</Link>

      <div className="card p-6 mb-5">
        <div className="flex items-start gap-4">
          <Avatar user={user} size="xl" />
          <div className="flex-1">
            <h1 className="text-lg font-bold text-gray-900">{user.name}</h1>
            <div className="flex items-center gap-2 mt-1 mb-3">
              <RoleBadge role={user.role} />
              {user.isBanned ? (
                <span className="badge bg-red-100 text-red-700">Banned</span>
              ) : user.isVerified ? (
                <span className="badge bg-brand-50 text-brand-700">Verified</span>
              ) : (
                <span className="badge bg-gray-100 text-gray-500">Unverified</span>
              )}
            </div>
            <div className="space-y-1 text-sm text-gray-500">
              <p className="flex items-center gap-1.5"><Mail size={13} /> {user.email}</p>
              {user.phone && <p className="flex items-center gap-1.5"><Phone size={13} /> {user.phone}</p>}
              <p className="flex items-center gap-1.5"><Calendar size={13} /> Joined {formatDate(user.createdAt)}</p>
              {user.village && <p className="flex items-center gap-1.5">🏘️ {user.village.name}</p>}
            </div>
          </div>
        </div>

        {user.isBanned && user.banReason && (
          <div className="mt-4 bg-red-50 border border-red-100 rounded-lg p-3">
            <p className="text-xs font-semibold text-red-700 mb-0.5">Ban Reason</p>
            <p className="text-sm text-red-600">{user.banReason}</p>
          </div>
        )}
      </div>

      {/* Stats */}
      {user.stats && (
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="card p-4 text-center">
            <FileText size={16} className="mx-auto text-gray-400 mb-1" />
            <p className="text-lg font-bold text-gray-800">{user.stats.totalIssues}</p>
            <p className="text-xs text-gray-400">Issues Reported</p>
          </div>
          <div className="card p-4 text-center">
            <CheckCircle2 size={16} className="mx-auto text-brand-500 mb-1" />
            <p className="text-lg font-bold text-brand-700">{user.stats.resolvedIssues}</p>
            <p className="text-xs text-gray-400">Resolved</p>
          </div>
        </div>
      )}

      {/* Actions */}
      {user.role !== 'super_admin' && (
        <div className="card p-5">
          <h3 className="section-title mb-4">Account Actions</h3>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={openRoleModal}>Change Role</Button>
            {user.isBanned ? (
              <Button variant="secondary" onClick={() => handleBanToggle(false)} loading={banning}>Unban User</Button>
            ) : (
              <Button variant="danger" onClick={() => handleBanToggle(true)}>Ban User</Button>
            )}
          </div>
        </div>
      )}

      {/* Ban modal */}
      <Modal
        open={banModalOpen}
        onClose={() => setBanModalOpen(false)}
        title="Ban User"
        footer={<>
          <Button variant="secondary" onClick={() => setBanModalOpen(false)}>Cancel</Button>
          <Button variant="danger" onClick={confirmBan} loading={banning}>Ban User</Button>
        </>}
      >
        <p className="text-sm text-gray-500 mb-3">This will prevent <strong>{user.name}</strong> from logging in. Please provide a reason.</p>
        <LabeledTextarea label="Ban Reason" required rows={3} value={banReason} onChange={(e) => setBanReason(e.target.value)} />
      </Modal>

      {/* Role modal */}
      <Modal
        open={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        title="Change User Role"
        footer={<>
          <Button variant="secondary" onClick={() => setRoleModalOpen(false)}>Cancel</Button>
          <Button onClick={handleRoleChange} loading={changingRole}>Save Role</Button>
        </>}
      >
        <div className="space-y-3">
          <LabeledSelect label="Role" value={newRole} onChange={(e) => setNewRole(e.target.value)}>
            <option value="citizen">Citizen</option>
            <option value="village_admin">Village Admin</option>
          </LabeledSelect>
          {newRole === 'village_admin' && (
            <LabeledSelect label="Assigned Village" required value={newVillage} onChange={(e) => setNewVillage(e.target.value)}>
              <option value="">Select village...</option>
              {villages.map(v => <option key={v._id} value={v._id}>{v.name}</option>)}
            </LabeledSelect>
          )}
        </div>
      </Modal>
    </div>
  );
}
