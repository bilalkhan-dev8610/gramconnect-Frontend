import { useState } from 'react';
import { ThumbsUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@store/authStore';
import issueService from '@services/issueService';
import toast from 'react-hot-toast';

/**
 * SupportButton — optimistic toggle, redirects to login if unauthenticated.
 */
export default function SupportButton({ issueId, initialSupported, initialCount, size = 'md' }) {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);

  const [supported, setSupported] = useState(initialSupported);
  const [count, setCount] = useState(initialCount || 0);
  const [busy, setBusy] = useState(false);

  const handleClick = async () => {
    if (!isAuthenticated) {
      navigate('/auth/login', { state: { from: window.location.pathname } });
      return;
    }
    if (busy) return;

    // Optimistic update
    const prevSupported = supported;
    const prevCount = count;
    setSupported(!prevSupported);
    setCount(prevSupported ? prevCount - 1 : prevCount + 1);
    setBusy(true);

    try {
      const res = await issueService.toggleSupport(issueId);
      setSupported(res.data.supported);
      setCount(res.data.supportCount);
    } catch {
      // Roll back on failure
      setSupported(prevSupported);
      setCount(prevCount);
      toast.error('Could not update support. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const isLarge = size === 'lg';

  return (
    <button
      onClick={handleClick}
      disabled={busy}
      className={`flex flex-col items-center justify-center gap-1 rounded-xl border-2 transition-all w-full ${
        isLarge ? 'py-4' : 'py-2.5'
      } ${
        supported
          ? 'bg-brand-50 border-brand-300 text-brand-700'
          : 'bg-white border-gray-200 text-gray-600 hover:border-brand-300 hover:bg-brand-50/50'
      }`}
    >
      <ThumbsUp size={isLarge ? 22 : 16} className={supported ? 'fill-brand-600' : ''} />
      <span className={isLarge ? 'text-xl font-bold' : 'text-sm font-semibold'}>{count}</span>
      {isLarge && <span className="text-xs text-gray-400">citizens support this</span>}
    </button>
  );
}
