import { useEffect, useState, useCallback } from 'react';
import { Plus, Edit2, UserCog } from 'lucide-react';
import toast from 'react-hot-toast';
import { villageService } from '@services/index';
import { adminService } from '@services/index';
import Modal from '@components/ui/Modal';
import Button from '@components/ui/Button';
import { LabeledInput, LabeledTextarea, LabeledSelect } from '@components/ui/FormFields';
import { ErrorState, EmptyState, RowSkeleton } from '@components/ui/Feedback';
import { INDIAN_STATES } from '@constants';

const emptyForm = { name: '', district: '', state: 'Haryana', pincode: '', description: '' };

export default function AdminVillages() {
  const [villages, setVillages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [assignModal, setAssignModal] = useState(null); // village being assigned
  const [admins, setAdmins] = useState([]);
  const [selectedAdmin, setSelectedAdmin] = useState('');
  const [assigning, setAssigning] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await villageService.getVillages({ limit: 100 });
      setVillages(res.data.villages);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEditingId(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (v) => {
    setEditingId(v._id);
    setForm({ name: v.name, district: v.district, state: v.state, pincode: v.pincode || '', description: v.description || '' });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editingId) {
        await villageService.updateVillage(editingId, form);
        toast.success('Village updated.');
      } else {
        await villageService.createVillage(form);
        toast.success('Village created.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.message || 'Could not save village.');
    } finally {
      setSaving(false);
    }
  };

  const openAssign = async (v) => {
    setAssignModal(v);
    setSelectedAdmin('');
    try {
      const res = await adminService.getUsers({ role: 'village_admin', limit: 100 });
      setAdmins(res.data.users);
    } catch {
      toast.error('Could not load admin list.');
    }
  };

  const handleAssign = async () => {
    if (!selectedAdmin) return;
    setAssigning(true);
    try {
      await villageService.assignAdmin(assignModal._id, selectedAdmin);
      toast.success('Village admin assigned.');
      setAssignModal(null);
      load();
    } catch (err) {
      toast.error(err.message || 'Could not assign admin.');
    } finally {
      setAssigning(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="page-title">Villages</h1>
          <p className="text-sm text-gray-500">Manage participating villages and their admins.</p>
        </div>
        <Button onClick={openCreate}><Plus size={15} /> Add Village</Button>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-3">{[...Array(6)].map((_, i) => <RowSkeleton key={i} />)}</div>
        ) : error ? (
          <div className="p-5"><ErrorState onRetry={load} /></div>
        ) : villages.length === 0 ? (
          <div className="p-5"><EmptyState title="No villages yet" action={<Button onClick={openCreate}>Add First Village</Button>} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-left">
                  <th className="px-4 py-2.5 font-medium text-gray-400 text-xs uppercase">Name</th>
                  <th className="px-4 py-2.5 font-medium text-gray-400 text-xs uppercase">District / State</th>
                  <th className="px-4 py-2.5 font-medium text-gray-400 text-xs uppercase">Admin</th>
                  <th className="px-4 py-2.5 font-medium text-gray-400 text-xs uppercase">Total Issues</th>
                  <th className="px-4 py-2.5 font-medium text-gray-400 text-xs uppercase">Resolved</th>
                  <th className="px-4 py-2.5"></th>
                </tr>
              </thead>
              <tbody>
                {villages.map(v => (
                  <tr key={v._id} className="border-b border-gray-50 last:border-0">
                    <td className="px-4 py-3 font-medium text-gray-800">{v.name}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{v.district}, {v.state}</td>
                    <td className="px-4 py-3 text-xs">{v.admin ? <span className="text-brand-600">{v.admin.name}</span> : <span className="text-gray-300">Unassigned</span>}</td>
                    <td className="px-4 py-3">{v.totalIssues || 0}</td>
                    <td className="px-4 py-3">{v.resolvedIssues || 0}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5 justify-end">
                        <button onClick={() => openAssign(v)} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-brand-600" title="Assign admin">
                          <UserCog size={15} />
                        </button>
                        <button onClick={() => openEdit(v)} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-brand-600" title="Edit">
                          <Edit2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Village' : 'Add New Village'}
        footer={<>
          <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} loading={saving}>{editingId ? 'Save Changes' : 'Create Village'}</Button>
        </>}
      >
        <div className="space-y-3">
          <LabeledInput label="Village Name" required value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} />
          <div className="grid grid-cols-2 gap-3">
            <LabeledInput label="District" required value={form.district} onChange={(e) => setForm(f => ({ ...f, district: e.target.value }))} />
            <LabeledSelect label="State" required value={form.state} onChange={(e) => setForm(f => ({ ...f, state: e.target.value }))}>
              {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
            </LabeledSelect>
          </div>
          <LabeledInput label="Pincode" hint="Optional" value={form.pincode} onChange={(e) => setForm(f => ({ ...f, pincode: e.target.value }))} />
          <LabeledTextarea label="Description" hint="Optional" rows={3} value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))} />
        </div>
      </Modal>

      {/* Assign Admin Modal */}
      <Modal
        open={!!assignModal}
        onClose={() => setAssignModal(null)}
        title={`Assign Admin — ${assignModal?.name || ''}`}
        footer={<>
          <Button variant="secondary" onClick={() => setAssignModal(null)}>Cancel</Button>
          <Button onClick={handleAssign} loading={assigning} disabled={!selectedAdmin}>Assign</Button>
        </>}
      >
        {admins.length === 0 ? (
          <p className="text-sm text-gray-400">No users with village_admin role found. Promote a user to village_admin first from the Users page.</p>
        ) : (
          <LabeledSelect label="Select Village Admin" value={selectedAdmin} onChange={(e) => setSelectedAdmin(e.target.value)}>
            <option value="">Choose an admin...</option>
            {admins.map(a => <option key={a._id} value={a._id}>{a.name} ({a.email})</option>)}
          </LabeledSelect>
        )}
      </Modal>
    </div>
  );
}
