import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { useAuthStore } from '@store/authStore';
import { LabeledInput } from '@components/ui/FormFields';
import Button from '@components/ui/Button';
import { passwordStrength } from '@utils/index';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(60),
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number').optional().or(z.literal('')),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Add an uppercase letter')
    .regex(/[a-z]/, 'Add a lowercase letter')
    .regex(/\d/, 'Add a number')
    .regex(/[^A-Za-z0-9]/, 'Add a special character'),
});

const STRENGTH_LABELS = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very strong'];
const STRENGTH_COLORS = ['bg-red-400', 'bg-red-400', 'bg-amber-400', 'bg-amber-400', 'bg-brand-500', 'bg-brand-600'];

export default function Register() {
  const navigate = useNavigate();
  const register_ = useAuthStore(s => s.register);
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [pwValue, setPwValue] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    setServerError('');
    const { phone, ...rest } = data;
    const payload = phone ? { ...rest, phone } : rest;
    const result = await register_(payload);
    if (result.success) {
      setSubmitted(true);
    } else {
      setServerError(result.message);
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-4">
        <div className="w-14 h-14 rounded-full bg-brand-50 flex items-center justify-center text-brand-600 mx-auto mb-4">
          <CheckCircle2 size={28} />
        </div>
        <h2 className="text-lg font-bold text-gray-900 mb-2">Check your email</h2>
        <p className="text-sm text-gray-500 mb-6">
          We've sent a verification link to your email address. Click it to activate your account.
        </p>
        <Link to="/auth/login" className="btn-primary btn-md w-full justify-center">
          Back to Sign In
        </Link>
      </div>
    );
  }

  const strength = pwValue ? passwordStrength(pwValue) : 0;

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 mb-1">Create your account</h1>
      <p className="text-sm text-gray-500 mb-6">Join your village's community of changemakers.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <LabeledInput
          label="Full Name"
          placeholder="Your full name"
          error={errors.name?.message}
          {...register('name')}
        />
        <LabeledInput
          label="Email Address"
          type="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <LabeledInput
          label="Phone Number"
          hint="Optional — used only for important alerts"
          placeholder="98XXXXXXXX"
          error={errors.phone?.message}
          {...register('phone')}
        />

        <div>
          <label className="label">Password</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a strong password"
              className={`input pr-10 ${errors.password ? 'input-error' : ''}`}
              {...register('password', { onChange: (e) => setPwValue(e.target.value) })}
            />
            <button
              type="button"
              onClick={() => setShowPassword(s => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {pwValue && (
            <div className="mt-2">
              <div className="flex gap-1">
                {[0, 1, 2, 3, 4].map(i => (
                  <div key={i} className={`h-1 flex-1 rounded-full ${i < strength ? STRENGTH_COLORS[strength] : 'bg-gray-150'}`} />
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-1">{STRENGTH_LABELS[strength]}</p>
            </div>
          )}
          {errors.password && <p className="error-msg">⚠ {errors.password.message}</p>}
        </div>

        {serverError && (
          <div className="bg-red-50 border border-red-100 rounded-lg px-3 py-2.5">
            <p className="text-sm text-red-600">{serverError}</p>
          </div>
        )}

        <Button type="submit" variant="primary" size="lg" loading={isSubmitting} className="w-full justify-center">
          Create Account
        </Button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        Already have an account?{' '}
        <Link to="/auth/login" className="text-brand-600 font-medium hover:underline no-underline">
          Sign In →
        </Link>
      </p>
    </div>
  );
}
