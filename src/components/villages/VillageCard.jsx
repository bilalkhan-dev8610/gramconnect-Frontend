import { Link } from 'react-router-dom';
import { MapPin, CheckCircle2 } from 'lucide-react';

export default function VillageCard({ village }) {
  const rate = village.totalIssues > 0
    ? Math.round((village.resolvedIssues / village.totalIssues) * 100)
    : 0;

  return (
    <Link to={`/villages/${village._id}`} className="card-hover p-4 block no-underline group">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-gray-900 group-hover:text-brand-700 transition-colors">
            {village.name}
          </h3>
          <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
            <MapPin size={11} /> {village.district}, {village.state}
          </p>
        </div>
        {village.admin && (
          <span className="badge bg-brand-50 text-brand-700 flex-shrink-0">
            <CheckCircle2 size={11} /> Managed
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-gray-50 rounded-lg py-2">
          <p className="text-sm font-bold text-gray-800">{village.totalIssues || 0}</p>
          <p className="text-[10px] text-gray-400">Total</p>
        </div>
        <div className="bg-gray-50 rounded-lg py-2">
          <p className="text-sm font-bold text-gray-800">{village.openIssues || 0}</p>
          <p className="text-[10px] text-gray-400">Open</p>
        </div>
        <div className="bg-brand-50 rounded-lg py-2">
          <p className="text-sm font-bold text-brand-700">{rate}%</p>
          <p className="text-[10px] text-brand-500">Resolved</p>
        </div>
      </div>
    </Link>
  );
}
