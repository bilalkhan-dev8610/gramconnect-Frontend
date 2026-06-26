/**
 * GramConnect — Application Constants
 * Single source of truth for all magic values.
 */

// ── API ────────────────────────────────────────────────────────────────────
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
export const SOCKET_URL   = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

// ── Auth ───────────────────────────────────────────────────────────────────
export const TOKEN_KEY    = 'gc_token';
export const USER_KEY     = 'gc_user';

// ── Roles ──────────────────────────────────────────────────────────────────
export const ROLES = {
  CITIZEN       : 'citizen',
  VILLAGE_ADMIN : 'village_admin',
  SUPER_ADMIN   : 'super_admin',
};

// ── Issue Status ───────────────────────────────────────────────────────────
export const ISSUE_STATUS = {
  SUBMITTED   : 'submitted',
  UNDER_REVIEW: 'under_review',
  IN_PROGRESS : 'in_progress',
  RESOLVED    : 'resolved',
  CLOSED      : 'closed',
  REJECTED    : 'rejected',
};

export const STATUS_LABELS = {
  submitted   : 'Submitted',
  under_review: 'Under Review',
  in_progress : 'In Progress',
  resolved    : 'Resolved',
  closed      : 'Closed',
  rejected    : 'Rejected',
};

export const STATUS_COLORS = {
  submitted   : { bg: 'bg-indigo-100', text: 'text-indigo-700',  dot: 'bg-indigo-500'  },
  under_review: { bg: 'bg-amber-100',  text: 'text-amber-700',   dot: 'bg-amber-500'   },
  in_progress : { bg: 'bg-blue-100',   text: 'text-blue-700',    dot: 'bg-blue-500'    },
  resolved    : { bg: 'bg-green-100',  text: 'text-green-700',   dot: 'bg-green-500'   },
  closed      : { bg: 'bg-gray-100',   text: 'text-gray-600',    dot: 'bg-gray-400'    },
  rejected    : { bg: 'bg-red-100',    text: 'text-red-700',     dot: 'bg-red-500'     },
};

// ── Issue Priority ─────────────────────────────────────────────────────────
export const PRIORITY_LABELS = {
  low     : 'Low',
  medium  : 'Medium',
  high    : 'High',
  critical: 'Critical',
};

export const PRIORITY_COLORS = {
  low     : { bg: 'bg-gray-100',   text: 'text-gray-600'   },
  medium  : { bg: 'bg-blue-100',   text: 'text-blue-700'   },
  high    : { bg: 'bg-amber-100',  text: 'text-amber-700'  },
  critical: { bg: 'bg-red-100',    text: 'text-red-700'    },
};

// ── Notification Types ─────────────────────────────────────────────────────
export const NOTIF_TYPES = {
  ISSUE_STATUS_CHANGED: 'issue_status_changed',
  NEW_COMMENT         : 'new_comment',
  ISSUE_SUPPORTED     : 'issue_supported',
  ISSUE_ASSIGNED      : 'issue_assigned',
  ADMIN_REMARK_ADDED  : 'admin_remark_added',
  ACCOUNT_BANNED      : 'account_banned',
  ACCOUNT_UNBANNED    : 'account_unbanned',
  WELCOME             : 'welcome',
  ISSUE_REJECTED      : 'issue_rejected',
};

// ── Socket Events ──────────────────────────────────────────────────────────
export const SOCKET_EVENTS = {
  // Client → Server
  JOIN_VILLAGE  : 'join_village',
  LEAVE_VILLAGE : 'leave_village',
  JOIN_USER_ROOM: 'join_user_room',

  // Server → Client
  NEW_COMMENT       : 'new_comment',
  COMMENT_DELETED   : 'comment_deleted',
  ISSUE_UPDATED     : 'issue_updated',
  NEW_ISSUE         : 'new_issue',
  SUPPORT_UPDATED   : 'support_updated',
  NEW_NOTIFICATION  : 'new_notification',
  ACCOUNT_ACTION    : 'account_action',
};

// ── Pagination ─────────────────────────────────────────────────────────────
export const DEFAULT_PAGE_SIZE = 10;
export const COMMENT_PAGE_SIZE = 20;

// ── File Upload ────────────────────────────────────────────────────────────
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/quicktime'];
export const MAX_IMAGE_SIZE_MB    = 5;
export const MAX_VIDEO_SIZE_MB    = 50;
export const MAX_EVIDENCE_FILES   = 5;

// ── Sort Options ───────────────────────────────────────────────────────────
export const SORT_OPTIONS = [
  { value: 'newest',         label: 'Newest First'       },
  { value: 'oldest',         label: 'Oldest First'       },
  { value: 'most_supported', label: 'Most Supported'     },
  { value: 'most_commented', label: 'Most Commented'     },
];

// ── Admin Status Transitions (which statuses an admin can move to) ─────────
export const VALID_STATUS_TRANSITIONS = {
  submitted   : ['under_review', 'rejected'],
  under_review: ['in_progress', 'rejected'],
  in_progress : ['resolved', 'rejected'],
  resolved    : ['closed'],
  closed      : [],
  rejected    : [],
};

// ── Departments (for issue assignment) ────────────────────────────────────
export const DEPARTMENTS = [
  'Public Works Department',
  'Water Supply Department',
  'Electricity Department',
  'Sanitation Department',
  'Health Department',
  'Education Department',
  'Police Department',
  'Agriculture Department',
  'Gram Panchayat Office',
  'Revenue Department',
  'Other',
];

// ── Indian States ──────────────────────────────────────────────────────────
export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar',
  'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
  'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra',
  'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli',
  'Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh',
  'Lakshadweep', 'Puducherry',
];
