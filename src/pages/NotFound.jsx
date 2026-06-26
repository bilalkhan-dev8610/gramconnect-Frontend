import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        <div className="text-6xl mb-2">🌾</div>
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">404</h1>
        <p className="text-base font-semibold text-gray-700 mb-1">Page not found</p>
        <p className="text-sm text-gray-400 mb-7">
          The page you're looking for doesn't exist or may have been moved.
        </p>
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => window.history.back()} className="btn-secondary btn-md">
            <ArrowLeft size={15} /> Go Back
          </button>
          <Link to="/" className="btn-primary btn-md">
            <Home size={15} /> Home
          </Link>
        </div>
      </div>
    </div>
  );
}
