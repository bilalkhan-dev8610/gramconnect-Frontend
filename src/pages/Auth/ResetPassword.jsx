import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, XCircle } from 'lucide-react';
import authService from '@services/authService';
import { LabeledInput } from '@components/ui/FormFields';
import Button from '@components/ui/Button';

const schema = z.object({
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Add an uppercase letter')
    .regex(/[a-z]/, 'Add a lowercase letter')
    .regex(/\d/, 'Add a number')
    .regex(/[^A-Za-z0-9]/, 'Add a special character'),
  confirmPassword: z.string(),
}).refine(data => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('form'); // form | success | expired

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    try {
      await authService.resetPassword(token, { newPassword: data.newPassword });
      setStatus('success');
      setTimeout(() => navigate('/auth/login'), 2500);
    } catch {
      setStatus('expired');
    }
  };

  if (status === 'success') {
    return (
      <div className="text-center py-4">
        <div className="w-14 h-14 rounded-full bg-brand-50 flex items-center justify-center text-brand-600 mx-auto mb-4">
          <CheckCircle2 size={28} />
        </div>
        <h2 className="text-lg font-bold text-gray-900 mb-2">Password reset!</h2>
        <p className="text-sm text-gray-500">Redirecting you to sign in…</p>
      </div>
    );
  }

  if (status === 'expired') {
    return (
      <div className="text-center py-4">
        <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center text-red-500 mx-auto mb-4">
          <XCircle size={28} />
        </div>
        <h2 className="text-lg font-bold text-gray-900 mb-2">Link expired</h2>
        <p className="text-sm text-gray-500 mb-6">This reset link is invalid or has expired. Please request a new one.</p>
        <Link to="/auth/forgot-password" className="btn-primary btn-md w-full justify-center">
          Request New Link
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 mb-1">Set a new password</h1>
      <p className="text-sm text-gray-500 mb-6">Choose a strong password for your account.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <LabeledInput
          label="New Password"
          type="password"
          placeholder="Enter new password"
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />
        <LabeledInput
          label="Confirm Password"
          type="password"
          placeholder="Re-enter new password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" variant="primary" size="lg" loading={isSubmitting} className="w-full justify-center">
          Reset Password
        </Button>
      </form>
    </div>
  );
}
