import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

export default function PublicLayout() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Navbar />
      <main className={`flex-1 ${isHome ? '' : 'page-container py-6 sm:py-8'}`}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
