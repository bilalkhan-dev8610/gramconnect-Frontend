/**
 * GramConnect — Utility Functions
 */

import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns';
import { STATUS_LABELS, STATUS_COLORS, PRIORITY_LABELS, PRIORITY_COLORS } from '@constants';

// ── Date Formatting ────────────────────────────────────────────────────────
export const formatDate = (date) => {
  if (!date) return '—';
  const d = new Date(date);
  if (isToday(d))     return `Today at ${format(d, 'h:mm a')}`;
  if (isYesterday(d)) return `Yesterday at ${format(d, 'h:mm a')}`;
  return format(d, 'dd MMM yyyy, h:mm a');
};

export const formatDateShort = (date) => {
  if (!date) return '—';
  return format(new Date(date), 'dd MMM yyyy');
};

export const formatRelative = (date) => {
  if (!date) return '—';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

// ── Number Formatting ──────────────────────────────────────────────────────
export const formatNumber = (n) => {
  if (n === null || n === undefined) return '0';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
};

// ── Status Helpers ─────────────────────────────────────────────────────────
export const getStatusLabel = (status) => STATUS_LABELS[status] || status;
export const getStatusColor = (status) => STATUS_COLORS[status] || STATUS_COLORS.submitted;

// ── Priority Helpers ───────────────────────────────────────────────────────
export const getPriorityLabel = (priority) => PRIORITY_LABELS[priority] || priority;
export const getPriorityColor = (priority) => PRIORITY_COLORS[priority] || PRIORITY_COLORS.medium;

// ── Avatar URL Fallback ────────────────────────────────────────────────────
export const getAvatarUrl = (user) => {
  if (user?.avatar?.url) return user.avatar.url;
  const name = user?.name || 'User';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=16a34a&color=fff&size=128`;
};

// ── Truncate Text ──────────────────────────────────────────────────────────
export const truncate = (str, max = 100) => {
  if (!str) return '';
  return str.length > max ? str.slice(0, max) + '…' : str;
};

// ── Slugify ────────────────────────────────────────────────────────────────
export const slugify = (str) =>
  str.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// ── Build Cloudinary thumbnail URL ────────────────────────────────────────
export const getCloudinaryThumb = (url, width = 400) => {
  if (!url || !url.includes('cloudinary.com')) return url;
  return url.replace('/upload/', `/upload/w_${width},q_auto,f_auto/`);
};

// ── File size formatter ────────────────────────────────────────────────────
export const formatFileSize = (bytes) => {
  if (bytes < 1024)        return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

// ── Build pagination range array for UI ───────────────────────────────────
export const getPaginationRange = (current, total, delta = 2) => {
  const range = [];
  const left  = Math.max(2, current - delta);
  const right = Math.min(total - 1, current + delta);

  range.push(1);
  if (left > 2) range.push('...');
  for (let i = left; i <= right; i++) range.push(i);
  if (right < total - 1) range.push('...');
  if (total > 1) range.push(total);

  return range;
};

// ── Validation helpers ─────────────────────────────────────────────────────
export const isValidEmail = (email) =>
  /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/.test(email);

export const isValidPhone = (phone) =>
  /^[6-9]\d{9}$/.test(phone);

export const isValidPincode = (pin) =>
  /^[1-9][0-9]{5}$/.test(pin);

export const passwordStrength = (password) => {
  let score = 0;
  if (password.length >= 8)          score++;
  if (/[A-Z]/.test(password))        score++;
  if (/[a-z]/.test(password))        score++;
  if (/\d/.test(password))           score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score; // 0-5
};

// ── Extract validation errors from API response ────────────────────────────
export const extractFieldErrors = (errors = []) => {
  return errors.reduce((acc, err) => {
    acc[err.field] = err.message;
    return acc;
  }, {});
};

// ── Classname helper (lightweight cn) ─────────────────────────────────────
export const cn = (...classes) =>
  classes.filter(Boolean).join(' ');

// ── Copy to clipboard ─────────────────────────────────────────────────────
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
};
