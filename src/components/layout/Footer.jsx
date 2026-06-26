import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100 mt-auto">
      <div className="page-container py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center text-white text-sm">🌿</div>
            <span className="text-sm font-semibold text-gray-700">GramConnect</span>
          </div>

          <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-gray-500">
            <Link to="/issues" className="no-underline hover:text-brand-600">Browse Issues</Link>
            <Link to="/villages" className="no-underline hover:text-brand-600">Villages</Link>
            <Link to="/issues/create" className="no-underline hover:text-brand-600">Report an Issue</Link>
          </nav>

          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} GramConnect · Empowering Village Communities
          </p>
        </div>
      </div>
    </footer>
  );
}
