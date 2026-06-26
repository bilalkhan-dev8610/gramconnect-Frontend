/**
 * GramConnect — Notification Store (Zustand)
 */
import { create } from 'zustand';
import { notifService } from '@services/index';

export const useNotifStore = create((set, get) => ({
  notifications : [],
  unreadCount   : 0,
  isLoading     : false,
  page          : 1,
  hasMore       : true,

  fetchUnreadCount: async () => {
    try {
      const res = await notifService.getUnreadCount();
      set({ unreadCount: res.data.unreadCount });
    } catch { /* silent */ }
  },

  fetchNotifications: async (reset = false) => {
    const { page } = get();
    const currentPage = reset ? 1 : page;
    set({ isLoading: true });
    try {
      const res = await notifService.getNotifications({ page: currentPage, limit: 20 });
      const newItems = res.data.notifications;
      const hasMore  = res.pagination.hasNextPage;
      set(s => ({
        notifications : reset ? newItems : [...s.notifications, ...newItems],
        unreadCount   : res.data.unreadCount,
        page          : currentPage + 1,
        hasMore,
        isLoading     : false,
      }));
    } catch {
      set({ isLoading: false });
    }
  },

  markRead: async (id) => {
    try {
      await notifService.markRead(id);
      set(s => ({
        notifications : s.notifications.map(n => n._id === id ? { ...n, isRead: true } : n),
        unreadCount   : Math.max(0, s.unreadCount - 1),
      }));
    } catch { /* silent */ }
  },

  markAllRead: async () => {
    try {
      await notifService.markAllRead();
      set(s => ({
        notifications : s.notifications.map(n => ({ ...n, isRead: true })),
        unreadCount   : 0,
      }));
    } catch { /* silent */ }
  },

  // Called by socket when new notification arrives
  addNotification: (notif) => {
    set(s => ({
      notifications : [notif, ...s.notifications],
      unreadCount   : s.unreadCount + 1,
    }));
  },

  deleteNotif: async (id) => {
    try {
      await notifService.deleteNotif(id);
      set(s => ({
        notifications: s.notifications.filter(n => n._id !== id),
      }));
    } catch { /* silent */ }
  },

  reset: () => set({ notifications: [], unreadCount: 0, page: 1, hasMore: true }),
}));


/**
 * GramConnect — UI Store (Zustand)
 * Global UI state: modals, loading overlays.
 */
import { create as createUI } from 'zustand';

export const useUIStore = createUI((set) => ({
  // Modal state
  modals: {},
  openModal  : (id, data = {}) => set(s => ({ modals: { ...s.modals, [id]: { open: true, data } } })),
  closeModal : (id)            => set(s => ({ modals: { ...s.modals, [id]: { open: false, data: {} } } })),
  isModalOpen: (id)            => (s) => s.modals[id]?.open || false,

  // Global page loading (for route transitions)
  pageLoading: false,
  setPageLoading: (v) => set({ pageLoading: v }),

  // Sidebar open state (mobile)
  sidebarOpen: false,
  toggleSidebar: () => set(s => ({ sidebarOpen: !s.sidebarOpen })),
  closeSidebar:  () => set({ sidebarOpen: false }),
}));


/**
 * GramConnect — Issue Filter Store (Zustand)
 * Stores filter/sort state for the issue list page.
 * Separate from issueData to allow independent updates.
 */
import { create as createFilter } from 'zustand';

export const useIssueFilterStore = createFilter((set) => ({
  filters: {
    village  : '',
    category : '',
    status   : '',
    priority : '',
    search   : '',
    sort     : 'newest',
    startDate: '',
    endDate  : '',
    page     : 1,
  },

  setFilter : (key, value) => set(s => ({ filters: { ...s.filters, [key]: value, page: 1 } })),
  setPage   : (page)       => set(s => ({ filters: { ...s.filters, page } })),
  resetFilters: ()         => set({ filters: { village: '', category: '', status: '', priority: '', search: '', sort: 'newest', startDate: '', endDate: '', page: 1 } }),

  // Build query params object for API
  getQueryParams: (s) => {
    const f = s.filters;
    const params = { page: f.page, limit: 10, sort: f.sort };
    if (f.village)   params.village   = f.village;
    if (f.category)  params.category  = f.category;
    if (f.status)    params.status    = f.status;
    if (f.priority)  params.priority  = f.priority;
    if (f.search)    params.search    = f.search;
    if (f.startDate) params.startDate = f.startDate;
    if (f.endDate)   params.endDate   = f.endDate;
    return params;
  },
}));
