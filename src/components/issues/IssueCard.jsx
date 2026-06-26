import { Link } from 'react-router-dom';
import { ThumbsUp, MessageCircle, MapPin } from 'lucide-react';
import { StatusBadge, CategoryBadge } from '@components/ui/Badges';
import { formatRelative } from '@utils/index';

/**
 * IssueCard — used in Home, IssueList, VillageDetail, MyIssues.
 */
export default function IssueCard({ issue }) {
  return (
    <Link
      to={`/issues/${issue._id}`}
      className="card-hover p-4 block no-underline group"
    >
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <CategoryBadge category={issue.category} />
        <StatusBadge status={issue.status} />
      </div>

      <h3 className="text-sm font-semibold text-gray-900 mb-1.5 line-clamp-2 group-hover:text-brand-700 transition-colors">
        {issue.title}
      </h3>

      <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-3">
        <MapPin size={12} />
        <span className="truncate">{issue.village?.name}</span>
        <span>·</span>
        <span>{formatRelative(issue.createdAt)}</span>
      </div>

      <div className="divider !my-2.5" />

      <div className="flex items-center gap-4 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <ThumbsUp size={13} className={issue.isSupported ? 'fill-brand-500 text-brand-500' : ''} />
          {issue.supportCount || 0}
        </span>
        <span className="flex items-center gap-1">
          <MessageCircle size={13} />
          {issue.commentCount || 0}
        </span>
      </div>
    </Link>
  );
}
