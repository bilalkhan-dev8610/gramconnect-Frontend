import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AppRoutes from './routes/AppRoutes';
import { useSocketInit } from '@hooks/index';
import { useAuthStore } from '@store/authStore';
import { useEffect } from 'react';

/**
 * SocketInitializer — mounts socket when user is authenticated.
 * Placed inside BrowserRouter so hooks that use navigation work.
 */
function SocketInitializer() {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  useSocketInit(isAuthenticated);
  return null;
}

export default function App() {
  // Rehydrate auth state from localStorage on cold start
  const rehydrate = useAuthStore(s => s.rehydrate);
  useEffect(() => { rehydrate(); }, [rehydrate]);

  return (
    <BrowserRouter>
      <SocketInitializer />

      {/* Global toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: '14px',
            borderRadius: '10px',
            padding: '12px 16px',
          },
          success: { iconTheme: { primary: '#16a34a', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#dc2626', secondary: '#fff' } },
        }}
      />

      <AppRoutes />
    </BrowserRouter>
  );
}
