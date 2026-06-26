import { getStatusLabel, getStatusColor, getPriorityLabel, getPriorityColor } from '@utils/index';

/**
 * Badge — generic pill badge.
 */
export function Badge({ children, bg = 'bg-gray-100', text = 'text-gray-600', className = '' }) {
  return (
    <span className={`badge ${bg} ${text} ${className}`}>
      {children}
    </span>
  );
}

/**
 * StatusBadge — colored dot + status label.
 */
export function StatusBadge({ status, className = '' }) {
  const c = getStatusColor(status);
  return (
    <span className={`badge ${c.bg} ${c.text} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {getStatusLabel(status)}
    </span>
  );
}

/**
 * PriorityBadge — colored priority pill.
 */
export function PriorityBadge({ priority, className = '' }) {
  const c = getPriorityColor(priority);
  const icon = priority === 'critical' ? '🔴' : priority === 'high' ? '🟠' : priority === 'medium' ? '🔵' : '⚪';
  return (
    <span className={`badge ${c.bg} ${c.text} ${className}`}>
      {icon} {getPriorityLabel(priority)}
    </span>
  );
}

/**
 * CategoryBadge — category icon + name, using category's own color.
 */
export function CategoryBadge({ category, className = '' }) {
  if (!category) return null;
  return (
    <span
      className={`badge ${className}`}
      style={{
        backgroundColor: `${category.color}1a`, // ~10% opacity
        color: category.color,
      }}
    >
      <span>{category.icon}</span>
      {category.name}
    </span>
  );
}

/**
 * RoleBadge — citizen / village_admin / super_admin
 */
export function RoleBadge({ role, className = '' }) {
  const map = {
    citizen      : { label: 'Citizen',       bg: 'bg-gray-100',   text: 'text-gray-600'  },
    village_admin: { label: 'Village Admin', bg: 'bg-amber-100',  text: 'text-amber-700' },
    super_admin  : { label: 'Super Admin',   bg: 'bg-red-100',    text: 'text-red-700'   },
  };
  const c = map[role] || map.citizen;
  return <span className={`badge ${c.bg} ${c.text} ${className}`}>{c.label}</span>;
}
