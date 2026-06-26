import { useEffect, useState, useCallback } from 'react';
import { Plus, Edit2, EyeOff, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { categoryService } from '@services/index';
import Modal from '@components/ui/Modal';
import Button from '@components/ui/Button';
import { LabeledInput, LabeledTextarea } from '@components/ui/FormFields';
import { ErrorState, EmptyState, CardSkeleton } from '@components/ui/Feedback';

const emptyForm = { name: '', icon: '📌', color: '#16a34a', description: '', sortOrder: 50 };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await categoryService.getCategories();
      setCategories(res.data.categories);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEditingId(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (c) => {
    setEditingId(c._id);
    setForm({ name: c.name, icon: c.icon, color: c.color, description: c.description || '', sortOrder: c.sortOrder });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editingId) {
        await categoryService.updateCategory(editingId, form);
        toast.success('Category updated.');
      } else {
        await categoryService.createCategory(form);
        toast.success('Category created.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.message || 'Could not save category.');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (c) => {
    try {
      await categoryService.updateCategory(c._id, { isActive: !c.isActive });
      load();
    } catch {
      toast.error('Could not update category.');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="page-title">Categories</h1>
          <p className="text-sm text-gray-500">Manage issue categories shown across the platform.</p>
        </div>
        <Button onClick={openCreate}><Plus size={15} /> Add Category</Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <CardSkeleton key={i} className="h-24" />)}
        </div>
      ) : error ? (
        <ErrorState onRetry={load} />
      ) : categories.length === 0 ? (
        <EmptyState title="No categories yet" action={<Button onClick={openCreate}>Add First Category</Button>} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map(c => (
            <div key={c._id} className="card p-4 flex items-start justify-between gap-2">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center text-lg flex-shrink-0" style={{ backgroundColor: `${c.color}1a` }}>
                  {c.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{c.name}</p>
                  <p className="text-xs text-gray-400 truncate">{c.description || 'No description'}</p>
                  <p className="text-xs text-gray-300 mt-0.5">{c.totalIssues || 0} issues</p>
                </div>
              </div>
              <div className="flex gap-1 flex-shrink-0">
                <button onClick={() => toggleActive(c)} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100" title={c.isActive ? 'Deactivate' : 'Activate'}>
                  {c.isActive ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
                <button onClick={() => openEdit(c)} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-brand-600" title="Edit">
                  <Edit2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Category' : 'Add New Category'}
        footer={<>
          <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} loading={saving}>{editingId ? 'Save Changes' : 'Create Category'}</Button>
        </>}
      >
        <div className="space-y-3">
          <LabeledInput label="Category Name" required value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} />
          <div className="grid grid-cols-2 gap-3">
            <LabeledInput label="Icon" hint="Emoji" value={form.icon} onChange={(e) => setForm(f => ({ ...f, icon: e.target.value }))} />
            <div>
              <label className="label">Color</label>
              <input type="color" value={form.color} onChange={(e) => setForm(f => ({ ...f, color: e.target.value }))} className="w-full h-10 rounded-lg border border-gray-300 cursor-pointer" />
            </div>
          </div>
          <LabeledTextarea label="Description" hint="Optional" rows={2} value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))} />
          <LabeledInput label="Sort Order" type="number" hint="Lower numbers appear first" value={form.sortOrder} onChange={(e) => setForm(f => ({ ...f, sortOrder: Number(e.target.value) }))} />
        </div>
      </Modal>
    </div>
  );
}
