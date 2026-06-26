import { Outlet, Link } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-green-100 flex flex-col items-center justify-center p-4">
      <Link to="/" className="flex items-center gap-2 mb-8 no-underline">
        <div className="w-9 h-9 bg-brand-600 rounded-xl flex items-center justify-center text-white text-lg">🌿</div>
        <span className="text-xl font-bold text-brand-800">GramConnect</span>
      </Link>

      <div className="w-full max-w-md bg-white rounded-2xl shadow-modal p-8">
        <Outlet />
      </div>

      <p className="mt-6 text-xs text-gray-400 text-center max-w-sm">
        By using GramConnect you agree to our Terms and Privacy Policy.
      </p>
    </div>
  );
}
