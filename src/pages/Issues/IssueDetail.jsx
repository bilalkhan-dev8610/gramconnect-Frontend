import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Calendar, User, Tag, Building2, X } from 'lucide-react';
import issueService from '@services/issueService';
import { StatusBadge, PriorityBadge, CategoryBadge } from '@components/ui/Badges';
import SupportButton from '@components/issues/SupportButton';
import StatusTimeline from '@components/issues/StatusTimeline';
import CommentSection from '@components/issues/CommentSection';
import { Spinner, ErrorState } from '@components/ui/Feedback';
import { useVillageSocket, useSocketEvent } from '@hooks/index';
import { formatDate, formatRelative, getCloudinaryThumb } from '@utils/index';
import { SOCKET_EVENTS } from '@constants';

export default function IssueDetail() {
  const { id } = useParams();
  const [issue, setIssue]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(false);
  const [lightbox, setLightbox] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await issueService.getIssue(id);
      setIssue(res.data.issue);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  useVillageSocket(issue?.village?._id);

  useSocketEvent(SOCKET_EVENTS.ISSUE_UPDATED, (data) => {
    if (data.issueId === id) load();
  });
  useSocketEvent(SOCKET_EVENTS.SUPPORT_UPDATED, (data) => {
    if (data.issueId === id) {
      setIssue(prev => prev ? { ...prev, supportCount: data.supportCount } : prev);
    }
  });

  if (loading) return <div className="flex justify-center py-20"><Spinner size={32} /></div>;
  if (error || !issue) return <ErrorState message="This issue could not be found." onRetry={load} />;

  return (
    <div>
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-4">
        <Link to="/issues" className="text-brand-600 no-underline hover:underline">Issues</Link>
        <span>/</span>
        <span className="truncate max-w-[200px]">{issue.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main column */}
        <div className="lg:col-span-2 space-y-5">
          {/* Header card */}
          <div className="card p-5">
            <div className="flex items-center gap-2 flex-wrap mb-3">
              <CategoryBadge category={issue.category} />
              <StatusBadge status={issue.status} />
              <PriorityBadge priority={issue.priority} />
            </div>

            <h1 className="text-xl font-bold text-gray-900 mb-3">{issue.title}</h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-400 mb-4">
              <span className="flex items-center gap-1"><MapPin size={12} /> {issue.location?.address}</span>
              <span className="flex items-center gap-1"><User size={12} /> {issue.reporter ? issue.reporter.name : 'Anonymous'}</span>
              <span className="flex items-center gap-1"><Calendar size={12} /> {formatDate(issue.createdAt)}</span>
            </div>

            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{issue.description}</p>

            {issue.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-4">
                {issue.tags.map(t => (
                  <span key={t} className="badge bg-gray-100 text-gray-500"><Tag size={10} /> {t}</span>
                ))}
              </div>
            )}

            {issue.assignedTo && (
              <div className="mt-4 flex items-center gap-1.5 text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
                <Building2 size={13} /> Assigned to <strong>{issue.assignedTo}</strong>
              </div>
            )}
          </div>

          {/* Evidence */}
          {issue.evidence?.length > 0 && (
            <div className="card p-5">
              <h3 className="section-title mb-3">Evidence ({issue.evidence.length})</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {issue.evidence.map((ev, i) => (
                  <button
                    key={ev._id || i}
                    onClick={() => ev.type === 'image' && setLightbox(ev.url)}
                    className="aspect-video rounded-lg overflow-hidden bg-gray-100 border border-gray-200"
                  >
                    {ev.type === 'image' ? (
                      <img src={getCloudinaryThumb(ev.url, 400)} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform" />
                    ) : (
                      <video src={ev.url} controls className="w-full h-full object-cover" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Status timeline */}
          <div className="card p-5">
            <h3 className="section-title mb-4">Status Timeline</h3>
            <StatusTimeline history={issue.statusHistory} />
          </div>

          {/* Comments */}
          <div className="card p-5">
            <CommentSection issueId={issue._id} />
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card p-5">
            <SupportButton
              issueId={issue._id}
              initialSupported={issue.isSupported}
              initialCount={issue.supportCount}
              size="lg"
            />
          </div>

          <div className="card p-5">
            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Location</h4>
            <p className="text-sm font-medium text-gray-800">{issue.location?.address}</p>
            {issue.location?.ward && <p className="text-xs text-gray-400 mt-1">Ward: {issue.location.ward}</p>}
            {issue.location?.landmark && <p className="text-xs text-gray-400">Landmark: {issue.location.landmark}</p>}
          </div>

          {issue.village && (
            <div className="card p-5">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Village</h4>
              <p className="text-sm font-medium text-gray-800">{issue.village.name}</p>
              <p className="text-xs text-gray-400 mb-2">{issue.village.district}, {issue.village.state}</p>
              <Link to={`/villages/${issue.village._id}`} className="text-xs text-brand-600 no-underline hover:underline">
                View all issues in {issue.village.name} →
              </Link>
            </div>
          )}

          <div className="card p-5 text-xs text-gray-400 space-y-1.5">
            <p>Reported {formatRelative(issue.createdAt)}</p>
            {issue.updatedAt !== issue.createdAt && <p>Updated {formatRelative(issue.updatedAt)}</p>}
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div onClick={() => setLightbox(null)} className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 animate-fade-in">
          <button className="absolute top-4 right-4 text-white p-2"><X size={24} /></button>
          <img src={lightbox} alt="" className="max-w-full max-h-full rounded-lg" />
        </div>
      )}
    </div>
  );
}
