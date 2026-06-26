import { Inbox, AlertTriangle, RefreshCw } from 'lucide-react';

/**
 * Spinner — inline loading indicator.
 */
export function Spinner({ size = 20, className = '' }) {
  return (
    <div
      className={`rounded-full border-2 border-gray-200 border-t-brand-600 animate-spin ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

/**
 * EmptyState — shown when a list/page has no data.
 */
export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-4">
      <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 mb-4">
        {icon || <Inbox size={26} />}
      </div>
      <h3 className="text-base font-semibold text-gray-800 mb-1">{title}</h3>
      {description && <p className="text-sm text-gray-400 max-w-sm mb-5">{description}</p>}
      {action}
    </div>
  );
}

/**
 * ErrorState — shown when a fetch fails.
 */
export function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-4">
      <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center text-red-400 mb-4">
        <AlertTriangle size={26} />
      </div>
      <h3 className="text-base font-semibold text-gray-800 mb-1">Couldn't load this</h3>
      <p className="text-sm text-gray-400 max-w-sm mb-5">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary btn-sm">
          <RefreshCw size={14} /> Try again
        </button>
      )}
    </div>
  );
}

/**
 * IssueCardSkeleton — loading placeholder matching IssueCard layout.
 */
export function IssueCardSkeleton() {
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 mb-3">
        <div className="skeleton h-5 w-20 rounded-full" />
        <div className="skeleton h-5 w-16 rounded-full" />
      </div>
      <div className="skeleton h-4 w-full rounded mb-2" />
      <div className="skeleton h-4 w-3/4 rounded mb-3" />
      <div className="skeleton h-3 w-1/2 rounded mb-4" />
      <div className="flex gap-4">
        <div className="skeleton h-3 w-12 rounded" />
        <div className="skeleton h-3 w-12 rounded" />
      </div>
    </div>
  );
}

/**
 * RowSkeleton — generic loading row for tables/lists.
 */
export function RowSkeleton({ className = 'h-12' }) {
  return <div className={`skeleton w-full ${className}`} />;
}

/**
 * CardSkeleton — generic card-shaped loading placeholder.
 */
export function CardSkeleton({ className = 'h-32' }) {
  return <div className={`skeleton w-full ${className}`} />;
}
