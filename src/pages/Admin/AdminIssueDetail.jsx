import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MapPin, User, Calendar } from 'lucide-react';
import { adminService } from '@services/index';
import { StatusBadge, PriorityBadge, CategoryBadge } from '@components/ui/Badges';
import StatusTimeline from '@components/issues/StatusTimeline';
import Button from '@components/ui/Button';
import { Spinner, ErrorState } from '@components/ui/Feedback';
import { formatDate, getCloudinaryThumb } from '@utils/index';
import { VALID_STATUS_TRANSITIONS, STATUS_LABELS, DEPARTMENTS } from '@constants';

export default function AdminIssueDetail() {
  const { id } = useParams();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [newStatus, setNewStatus] = useState('');
  const [remark, setRemark] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [priority, setPriority] = useState('');
  const [updatingPriority, setUpdatingPriority] = useState(false);

  const [department, setDepartment] = useState('');
  const [assigning, setAssigning] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await adminService.getAdminIssue(id);
      setIssue(res.data.issue);
      setPriority(res.data.issue.priority);
      setDepartment(res.data.issue.assignedTo || '');
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleStatusUpdate = async () => {
    if (!newStatus) return;
    setUpdatingStatus(true);
    try {
      const res = await adminService.updateStatus(id, { status: newStatus, remark });
      setIssue(res.data.issue);
      setNewStatus('');
      setRemark('');
      toast.success(`Status updated to ${STATUS_LABELS[res.data.issue.status]}.`);
    } catch (err) {
      toast.error(err.message || 'Could not update status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handlePriorityUpdate = async () => {
    setUpdatingPriority(true);
    try {
      const res = await adminService.updatePriority(id, { priority });
      setIssue(res.data.issue);
      toast.success('Priority updated.');
    } catch (err) {
      toast.error(err.message || 'Could not update priority.');
    } finally {
      setUpdatingPriority(false);
    }
  };

  const handleAssign = async () => {
    if (!department) return;
    setAssigning(true);
    try {
      const res = await adminService.assignDepartment(id, { assignedTo: department });
      setIssue(res.data.issue);
      toast.success('Issue assigned.');
    } catch (err) {
      toast.error(err.message || 'Could not assign department.');
    } finally {
      setAssigning(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner size={32} /></div>;
  if (error || !issue) return <ErrorState message="This issue could not be found." onRetry={load} />;

  const availableTransitions = VALID_STATUS_TRANSITIONS[issue.status] || [];

  return (
    <div>
      <Link to="/admin/issues" className="text-sm text-gray-400 hover:text-brand-600 no-underline mb-3 inline-block">← Back to Issues</Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-5">
          <div className="card p-5">
            <div className="flex items-center gap-2 flex-wrap mb-3">
              <CategoryBadge category={issue.category} />
              <StatusBadge status={issue.status} />
              <PriorityBadge priority={issue.priority} />
            </div>
            <h1 className="text-lg font-bold text-gray-900 mb-3">{issue.title}</h1>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400 mb-3">
              <span className="flex items-center gap-1"><MapPin size={12} /> {issue.location?.address}, {issue.village?.name}</span>
              <span className="flex items-center gap-1"><User size={12} /> {issue.reporter?.name} ({issue.reporter?.email})</span>
              <span className="flex items-center gap-1"><Calendar size={12} /> {formatDate(issue.createdAt)}</span>
            </div>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{issue.description}</p>
          </div>

          {issue.evidence?.length > 0 && (
            <div className="card p-5">
              <h3 className="section-title mb-3">Evidence ({issue.evidence.length})</h3>
              <div className="grid grid-cols-3 gap-3">
                {issue.evidence.map((ev, i) => (
                  <div key={ev._id || i} className="aspect-video rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                    {ev.type === 'image' ? (
                      <img src={getCloudinaryThumb(ev.url, 300)} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <video src={ev.url} controls className="w-full h-full object-cover" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card p-5">
            <h3 className="section-title mb-4">Status History</h3>
            <StatusTimeline history={issue.statusHistory} />
          </div>
        </div>

        {/* Action panel */}
        <div className="space-y-4">
          {/* Status update */}
          <div className="card p-5 !bg-amber-50/50 !border-amber-100">
            <h3 className="text-sm font-bold text-amber-800 mb-3">⚙️ Update Status</h3>
            {availableTransitions.length === 0 ? (
              <p className="text-xs text-amber-700">This issue is in a final state.</p>
            ) : (
              <div className="space-y-3">
                <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="input bg-white">
                  <option value="">Select new status...</option>
                  {availableTransitions.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                </select>
                <textarea
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                  placeholder="Add a remark (optional)..."
                  rows={3}
                  className="input bg-white resize-none"
                  maxLength={500}
                />
                <Button onClick={handleStatusUpdate} loading={updatingStatus} disabled={!newStatus} className="w-full justify-center">
                  Update Status
                </Button>
              </div>
            )}
          </div>

          {/* Assign department */}
          <div className="card p-5">
            <h3 className="text-sm font-bold text-gray-800 mb-3">🏢 Assign Department</h3>
            <select value={department} onChange={(e) => setDepartment(e.target.value)} className="input mb-3">
              <option value="">Select department...</option>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <Button variant="secondary" onClick={handleAssign} loading={assigning} disabled={!department} className="w-full justify-center">
              Assign
            </Button>
          </div>

          {/* Priority */}
          <div className="card p-5">
            <h3 className="text-sm font-bold text-gray-800 mb-3">⚡ Priority</h3>
            <div className="flex flex-wrap gap-2 mb-3">
              {['low', 'medium', 'high', 'critical'].map(p => (
                <button
                  key={p}
                  onClick={() => setPriority(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border-2 capitalize transition-colors ${
                    priority === p ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-gray-200 text-gray-500'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <Button variant="secondary" size="sm" onClick={handlePriorityUpdate} loading={updatingPriority} disabled={priority === issue.priority} className="w-full justify-center">
              Update Priority
            </Button>
          </div>

          {/* Stats */}
          <div className="card p-5">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Issue Stats</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-400">Supports</span><span className="font-semibold text-brand-600">{issue.supportCount}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Comments</span><span className="font-semibold">{issue.commentCount}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Days Open</span><span className="font-semibold">{Math.floor((Date.now() - new Date(issue.createdAt)) / 86400000)}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
