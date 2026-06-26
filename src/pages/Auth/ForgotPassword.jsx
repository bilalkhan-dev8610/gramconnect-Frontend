import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, ArrowLeft } from 'lucide-react';
import authService from '@services/authService';
import { LabeledInput } from '@components/ui/FormFields';
import Button from '@components/ui/Button';

const schema = z.object({
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
});

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    try {
      await authService.forgotPassword(data.email);
    } catch {
      // Backend always returns success to avoid email enumeration
    } finally {
      setSent(true);
    }
  };

  if (sent) {
    return (
      <div className="text-center py-4">
        <div className="w-14 h-14 rounded-full bg-brand-50 flex items-center justify-center text-brand-600 mx-auto mb-4">
          <Mail size={26} />
        </div>
        <h2 className="text-lg font-bold text-gray-900 mb-2">Check your inbox</h2>
        <p className="text-sm text-gray-500 mb-6">
          If that email is registered, we've sent a password reset link. It expires in 15 minutes.
        </p>
        <Link to="/auth/login" className="btn-secondary btn-md w-full justify-center">
          <ArrowLeft size={15} /> Back to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 mb-1">Forgot password?</h1>
      <p className="text-sm text-gray-500 mb-6">Enter your email and we'll send you a reset link.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <LabeledInput
          label="Email Address"
          type="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Button type="submit" variant="primary" size="lg" loading={isSubmitting} className="w-full justify-center">
          Send Reset Link
        </Button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        <Link to="/auth/login" className="text-brand-600 font-medium hover:underline no-underline">
          ← Back to Sign In
        </Link>
      </p>
    </div>
  );
}
