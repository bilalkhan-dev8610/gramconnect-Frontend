import { useState, useEffect, useCallback } from 'react';
import { Send, Shield, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@store/authStore';
import { useSocketEvent } from '@hooks/index';
import issueService from '@services/issueService';
import Avatar from '@components/ui/Avatar';
import { Spinner } from '@components/ui/Feedback';
import { formatRelative } from '@utils/index';
import { SOCKET_EVENTS } from '@constants';

export default function CommentSection({ issueId }) {
  const { user, isAuthenticated } = useAuthStore(s => ({ user: s.user, isAuthenticated: s.isAuthenticated }));

  const [comments, setComments]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [text, setText]           = useState('');
  const [posting, setPosting]     = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText]   = useState('');

  const loadComments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await issueService.getComments(issueId, { limit: 50 });
      setComments(res.data.comments);
    } catch {
      toast.error('Could not load comments.');
    } finally {
      setLoading(false);
    }
  }, [issueId]);

  useEffect(() => { loadComments(); }, [loadComments]);

  // Real-time: new comment from another user
  useSocketEvent(SOCKET_EVENTS.NEW_COMMENT, useCallback((data) => {
    if (data.issueId === issueId) {
      setComments(prev => prev.some(c => c._id === data.comment._id) ? prev : [...prev, data.comment]);
    }
  }, [issueId]));

  useSocketEvent(SOCKET_EVENTS.COMMENT_DELETED, useCallback((data) => {
    if (data.issueId === issueId) {
      setComments(prev => prev.map(c => c._id === data.commentId ? { ...c, isDeleted: true, text: '[This comment has been deleted]' } : c));
    }
  }, [issueId]));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() || posting) return;
    setPosting(true);
    try {
      const res = await issueService.addComment(issueId, text.trim());
      setComments(prev => [...prev, res.data.comment]);
      setText('');
    } catch (err) {
      toast.error(err.message || 'Could not post comment.');
    } finally {
      setPosting(false);
    }
  };

  const startEdit = (c) => { setEditingId(c._id); setEditText(c.text); };

  const submitEdit = async (commentId) => {
    if (!editText.trim()) return;
    try {
      const res = await issueService.updateComment(issueId, commentId, editText.trim());
      setComments(prev => prev.map(c => c._id === commentId ? res.data.comment : c));
      setEditingId(null);
    } catch (err) {
      toast.error(err.message || 'Could not update comment.');
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await issueService.deleteComment(issueId, commentId);
      setComments(prev => prev.map(c => c._id === commentId ? { ...c, isDeleted: true, text: '[This comment has been deleted]' } : c));
    } catch (err) {
      toast.error(err.message || 'Could not delete comment.');
    }
  };

  const canEdit = (c) => !c.isDeleted && c.author?._id === user?._id &&
    (Date.now() - new Date(c.createdAt).getTime()) < 15 * 60 * 1000;
  const canDelete = (c) => !c.isDeleted && (c.author?._id === user?._id || ['village_admin', 'super_admin'].includes(user?.role));

  return (
    <div>
      <h3 className="section-title mb-4">Comments ({comments.filter(c => !c.isDeleted).length})</h3>

      {loading ? (
        <div className="flex justify-center py-8"><Spinner /></div>
      ) : comments.length === 0 ? (
        <p className="text-sm text-gray-400 py-4">No comments yet. Be the first to respond.</p>
      ) : (
        <div className="space-y-4 mb-5">
          {comments.map(c => (
            <div key={c._id} className="flex gap-3">
              <Avatar user={c.author} size="sm" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-gray-900">
                    {c.isDeleted ? 'Deleted' : c.author?.name || 'Unknown'}
                  </span>
                  {c.isAdminComment && !c.isDeleted && (
                    <span className="badge bg-brand-50 text-brand-700">
                      <Shield size={10} /> Official
                    </span>
                  )}
                  <span className="text-xs text-gray-400">{formatRelative(c.createdAt)}</span>
                  {c.isEdited && !c.isDeleted && <span className="text-xs text-gray-300">(edited)</span>}
                </div>

                {editingId === c._id ? (
                  <div className="mt-1.5 flex gap-2">
                    <input
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="input flex-1"
                      maxLength={500}
                      autoFocus
                    />
                    <button onClick={() => submitEdit(c._id)} className="btn-primary btn-sm">Save</button>
                    <button onClick={() => setEditingId(null)} className="btn-ghost btn-sm">Cancel</button>
                  </div>
                ) : (
                  <p className={`text-sm mt-0.5 ${c.isDeleted ? 'text-gray-400 italic' : 'text-gray-700'}`}>
                    {c.text}
                  </p>
                )}

                {!c.isDeleted && editingId !== c._id && (canEdit(c) || canDelete(c)) && (
                  <div className="flex gap-3 mt-1">
                    {canEdit(c) && (
                      <button onClick={() => startEdit(c)} className="text-xs text-gray-400 hover:text-brand-600 flex items-center gap-1">
                        <Pencil size={11} /> Edit
                      </button>
                    )}
                    {canDelete(c) && (
                      <button onClick={() => handleDelete(c._id)} className="text-xs text-gray-400 hover:text-red-600 flex items-center gap-1">
                        <Trash2 size={11} /> Delete
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a comment..."
            className="input flex-1"
            maxLength={500}
          />
          <button type="submit" disabled={posting || !text.trim()} className="btn-primary btn-md px-3">
            <Send size={16} />
          </button>
        </form>
      ) : (
        <p className="text-sm text-gray-400 bg-gray-50 rounded-lg p-3 text-center">
          Please sign in to leave a comment.
        </p>
      )}
    </div>
  );
}
