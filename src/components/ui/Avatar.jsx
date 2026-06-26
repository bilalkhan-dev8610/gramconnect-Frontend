import { getAvatarUrl } from '@utils/index';

const SIZE_MAP = { xs: 24, sm: 32, md: 40, lg: 56, xl: 80 };

/**
 * Avatar — user profile image with automatic fallback.
 */
export default function Avatar({ user, size = 'md', className = '' }) {
  const px = SIZE_MAP[size] || SIZE_MAP.md;
  return (
    <img
      src={getAvatarUrl(user)}
      alt={user?.name || 'User avatar'}
      className={`avatar ${className}`}
      style={{ width: px, height: px }}
      loading="lazy"
    />
  );
}
