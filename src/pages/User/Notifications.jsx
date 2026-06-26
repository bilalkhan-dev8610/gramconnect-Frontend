import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { CheckCheck, MessageCircle, ThumbsUp, RefreshCw, Trash2, Bell, Shield } from 'lucide-react';
import { useNotifStore } from '@store/index';
import { EmptyState, Spinner } from '@components/ui/Feedback';
import { formatRelative } from '@utils/index';
import { NOTIF_TYPES } from '@constants';

const ICON_MAP = {
  [NOTIF_TYPES.ISSUE_STATUS_CHANGED]: { icon: RefreshCw, bg: 'bg-blue-50', color: 'text-blue-600' },
  [NOTIF_TYPES.NEW_COMMENT]         : { icon: MessageCircle, bg: 'bg-purple-50', color: 'text-purple-600' },
  [NOTIF_TYPES.ISSUE_SUPPORTED]     : { icon: ThumbsUp, bg: 'bg-brand-50', color: 'text-brand-600' },
  [NOTIF_TYPES.ISSUE_ASSIGNED]      : { icon: Shield, bg: 'bg-amber-50', color: 'text-amber-600' },
  [NOTIF_TYPES.ADMIN_REMARK_ADDED]  : { icon: MessageCircle, bg: 'bg-amber-50', color: 'text-amber-600' },
  [NOTIF_TYPES.ACCOUNT_BANNED]      : { icon: Bell, bg: 'bg-red-50', color: 'text-red-600' },
  [NOTIF_TYPES.WELCOME]             : { icon: CheckCheck, bg: 'bg-brand-50', color: 'text-brand-600' },
  [NOTIF_TYPES.ISSUE_REJECTED]      : { icon: Bell, bg: 'bg-red-50', color: 'text-red-600' },
};

export default function Notifications() {
  const { notifications, unreadCount, isLoading, fetchNotifications, markRead, markAllRead, deleteNotif } = useNotifStore();
  const [initialLoad, setInitialLoad] = useState(true);

  const load = useCallback(async () => {
    await fetchNotifications(true);
    setInitialLoad(false);
  }, [fetchNotifications]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="max-w-xl mx-auto">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <h1 className="page-title">Notifications</h1>
          {unreadCount > 0 && <span className="badge bg-blue-100 text-blue-700">{unreadCount} unread</span>}
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="text-sm text-brand-600 hover:underline flex items-center gap-1">
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </div>

      {initialLoad && isLoading ? (
        <div className="flex justify-center py-16"><Spinner size={28} /></div>
      ) : notifications.length === 0 ? (
        <EmptyState icon={<Bell size={26} />} title="You're all caught up" description="New notifications about your issues will appear here." />
      ) : (
        <div className="space-y-2">
          {notifications.map(n => {
            const cfg = ICON_MAP[n.type] || ICON_MAP[NOTIF_TYPES.WELCOME];
            const Icon = cfg.icon;
            const content = (
              <div
                className={`flex gap-3 p-3.5 rounded-xl border transition-colors ${
                  n.isRead ? 'bg-white border-gray-100' : 'bg-blue-50/50 border-blue-100'
                }`}
              >
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${cfg.bg} ${cfg.color}`}>
                  <Icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-sm font-semibold ${n.isRead ? 'text-gray-600' : 'text-gray-900'}`}>{n.title}</p>
                    <span className="text-[11px] text-gray-400 flex-shrink-0">{formatRelative(n.createdAt)}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-0.5">{n.message}</p>
                </div>
                {!n.isRead && <span className="w-2 h-2 rounded-full bg-brand-500 flex-shrink-0 mt-1.5" />}
              </div>
            );

            return (
              <div key={n._id} className="group relative">
                {n.relatedIssue ? (
                  <Link
                    to={`/issues/${n.relatedIssue._id || n.relatedIssue}`}
                    onClick={() => !n.isRead && markRead(n._id)}
                    className="block no-underline"
                  >
                    {content}
                  </Link>
                ) : (
                  <div onClick={() => !n.isRead && markRead(n._id)} className="cursor-pointer">
                    {content}
                  </div>
                )}
                <button
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); deleteNotif(n._id); }}
                  className="absolute top-3 right-3 p-1 rounded text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
