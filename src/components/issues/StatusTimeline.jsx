import { getStatusColor, getStatusLabel, formatDate } from '@utils/index';

export default function StatusTimeline({ history = [] }) {
  if (history.length === 0) {
    return <p className="text-sm text-gray-400">No status history yet.</p>;
  }

  return (
    <div>
      {history.map((step, i) => {
        const c = getStatusColor(step.status);
        const isLast = i === history.length - 1;
        return (
          <div key={step._id || i} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span className={`w-3 h-3 rounded-full ${c.dot} ring-4 ring-white flex-shrink-0`} />
              {!isLast && <span className="w-0.5 flex-1 bg-gray-200 my-1" />}
            </div>
            <div className={`pb-5 ${isLast ? 'pb-0' : ''}`}>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-gray-900">{getStatusLabel(step.status)}</span>
                <span className="text-xs text-gray-400">{formatDate(step.changedAt)}</span>
              </div>
              {step.changedBy?.name && (
                <p className="text-xs text-gray-400 mt-0.5">by {step.changedBy.name}</p>
              )}
              {step.remark && (
                <p className="text-sm text-gray-600 mt-1 bg-gray-50 rounded-lg px-3 py-2">{step.remark}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
