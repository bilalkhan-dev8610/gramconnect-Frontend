import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileText, Users, CheckCircle2, MapPin } from 'lucide-react';
import issueService from '@services/issueService';
import { villageService } from '@services/index';
import IssueCard from '@components/issues/IssueCard';
import { IssueCardSkeleton, EmptyState } from '@components/ui/Feedback';

export default function Home() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalIssues: 0, totalVillages: 0 });

  useEffect(() => {
    (async () => {
      try {
        const [issuesRes, villagesRes] = await Promise.all([
          issueService.getIssues({ limit: 6, sort: 'newest' }),
          villageService.getVillages({ limit: 1 }),
        ]);
        setIssues(issuesRes.data.issues);
        setStats({
          totalIssues  : issuesRes.pagination?.totalItems || 0,
          totalVillages: villagesRes.pagination?.totalItems || 0,
        });
      } catch {
        // Silent — page still renders without stats
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const resolvedCount = issues.filter(i => ['resolved', 'closed'].includes(i.status)).length;
  const resolutionPct = issues.length ? Math.round((resolvedCount / issues.length) * 100) : 0;

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-800 via-brand-700 to-brand-600 text-white">
        <div className="page-container py-14 sm:py-20 text-center">
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight mb-3">
            Report. Support. Resolve.
          </h1>
          <p className="text-brand-100 text-sm sm:text-base max-w-lg mx-auto mb-7">
            Your voice drives change in your village. Report local issues, rally support from neighbors, and track every step to resolution.
          </p>
          <div className="flex flex-col xs:flex-row items-center justify-center gap-3">
            <Link to="/issues/create" className="btn-primary btn-lg !bg-white !text-brand-700 hover:!bg-brand-50 w-full xs:w-auto justify-center">
              Report an Issue
            </Link>
            <Link to="/issues" className="btn-secondary btn-lg !bg-transparent !border-white/40 !text-white hover:!bg-white/10 w-full xs:w-auto justify-center">
              Browse Issues <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-white border-b border-gray-100">
        <div className="page-container py-5">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-brand-700">{stats.totalIssues}+</p>
              <p className="text-xs text-gray-400 flex items-center justify-center gap-1 mt-0.5"><FileText size={12} /> Issues Raised</p>
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-brand-700">{stats.totalVillages}+</p>
              <p className="text-xs text-gray-400 flex items-center justify-center gap-1 mt-0.5"><MapPin size={12} /> Villages</p>
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-brand-700">{resolutionPct}%</p>
              <p className="text-xs text-gray-400 flex items-center justify-center gap-1 mt-0.5"><CheckCircle2 size={12} /> Resolved</p>
            </div>
          </div>
        </div>
      </section>

      {/* Recent issues */}
      <section className="page-container py-8 sm:py-10">
        <div className="flex items-center justify-between mb-5">
          <h2 className="section-title">Recent Issues</h2>
          <Link to="/issues" className="text-sm text-brand-600 font-medium flex items-center gap-1 no-underline hover:underline">
            View all <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => <IssueCardSkeleton key={i} />)}
          </div>
        ) : issues.length === 0 ? (
          <EmptyState
            icon={<Users size={26} />}
            title="No issues reported yet"
            description="Be the first to report an issue in your village and start the conversation."
            action={<Link to="/issues/create" className="btn-primary btn-md">Report the First Issue</Link>}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {issues.map(issue => <IssueCard key={issue._id} issue={issue} />)}
          </div>
        )}
      </section>

      {/* CTA strip */}
      <section className="bg-brand-50 border-t border-brand-100">
        <div className="page-container py-10 text-center">
          <h2 className="text-lg font-bold text-gray-900 mb-2">Have an issue in your village?</h2>
          <p className="text-sm text-gray-500 mb-5 max-w-md mx-auto">
            From potholes to power cuts — every report helps your local administration act faster.
          </p>
          <Link to="/issues/create" className="btn-primary btn-lg">Report an Issue Now</Link>
        </div>
      </section>
    </div>
  );
}
