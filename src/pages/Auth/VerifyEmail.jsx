import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, XCircle } from 'lucide-react';
import authService from '@services/authService';
import { Spinner } from '@components/ui/Feedback';

export default function VerifyEmail() {
  const { token } = useParams();
  const [status, setStatus] = useState('loading'); // loading | success | error
  const [message, setMessage] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await authService.verifyEmail(token);
        if (!cancelled) setStatus('success');
      } catch (err) {
        if (!cancelled) {
          setStatus('error');
          setMessage(err.message || 'Verification link is invalid or has expired.');
        }
      }
    })();
    return () => { cancelled = true; };
  }, [token]);

  if (status === 'loading') {
    return (
      <div className="text-center py-8">
        <Spinner size={32} className="mx-auto mb-4" />
        <p className="text-sm text-gray-500">Verifying your email…</p>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="text-center py-4">
        <div className="w-14 h-14 rounded-full bg-brand-50 flex items-center justify-center text-brand-600 mx-auto mb-4">
          <CheckCircle2 size={28} />
        </div>
        <h2 className="text-lg font-bold text-gray-900 mb-2">Email verified!</h2>
        <p className="text-sm text-gray-500 mb-6">Your account is ready. You can now sign in.</p>
        <Link to="/auth/login" className="btn-primary btn-md w-full justify-center">
          Continue to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="text-center py-4">
      <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center text-red-500 mx-auto mb-4">
        <XCircle size={28} />
      </div>
      <h2 className="text-lg font-bold text-gray-900 mb-2">Verification failed</h2>
      <p className="text-sm text-gray-500 mb-6">{message}</p>
      <Link to="/auth/register" className="btn-secondary btn-md w-full justify-center">
        Back to Register
      </Link>
    </div>
  );
}
