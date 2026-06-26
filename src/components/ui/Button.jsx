import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@utils/index';

/**
 * Button — primary interactive element.
 * variant: primary | secondary | danger | ghost
 * size: sm | md | lg
 */
const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', loading = false, disabled, children, className, ...props },
  ref
) {
  const variantClass = {
    primary  : 'btn-primary',
    secondary: 'btn-secondary',
    danger   : 'btn-danger',
    ghost    : 'btn-ghost',
  }[variant];

  const sizeClass = {
    sm: 'btn-sm',
    md: 'btn-md',
    lg: 'btn-lg',
  }[size];

  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(variantClass, sizeClass, className)}
      {...props}
    >
      {loading && <Loader2 size={size === 'sm' ? 14 : 16} className="animate-spin" />}
      {children}
    </button>
  );
});

export default Button;
