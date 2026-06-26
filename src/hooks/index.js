/**
 * GramConnect — Custom Hooks
 */

// ────────────────────────────────────────────────────────────────────────────
// useSocket — manage socket lifecycle + village room joins
// ────────────────────────────────────────────────────────────────────────────
import { useEffect, useRef } from 'react';
import { connectSocket, disconnectSocket, getSocket } from '@socket/socketClient';
import { SOCKET_EVENTS } from '@constants';
import { useNotifStore } from '@store/index';
import { useAuthStore } from '@store/authStore';

export function useSocketInit(isAuthenticated) {
  useEffect(() => {
    if (isAuthenticated) {
      const socket = connectSocket();
      const user = useAuthStore.getState().user;
      // Join personal room for notifications
      socket.emit(SOCKET_EVENTS.JOIN_USER_ROOM, { userId: user?._id });
    } else {
      disconnectSocket();
    }
    return () => {};
  }, [isAuthenticated]);
}

export function useVillageSocket(villageId) {
  const addNotification = useNotifStore(s => s.addNotification);
  const prevVillageId = useRef(null);

  useEffect(() => {
    const socket = getSocket();
    if (!socket || !villageId) return;

    // Leave previous village room
    if (prevVillageId.current && prevVillageId.current !== villageId) {
      socket.emit(SOCKET_EVENTS.LEAVE_VILLAGE, { villageId: prevVillageId.current });
    }

    // Join new village room
    socket.emit(SOCKET_EVENTS.JOIN_VILLAGE, { villageId });
    prevVillageId.current = villageId;

    return () => {
      socket.emit(SOCKET_EVENTS.LEAVE_VILLAGE, { villageId });
    };
  }, [villageId]);
}

// Subscribe to a socket event, auto-cleanup on unmount
export function useSocketEvent(event, handler) {
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    socket.on(event, handler);
    return () => socket.off(event, handler);
  }, [event, handler]);
}


// ────────────────────────────────────────────────────────────────────────────
// useAuth — convenience hook wrapping authStore
// ────────────────────────────────────────────────────────────────────────────
export function useAuth() {
  return useAuthStore(s => ({
    user           : s.user,
    token          : s.token,
    isAuthenticated: s.isAuthenticated,
    isLoading      : s.isLoading,
    login          : s.login,
    logout         : s.logout,
    register       : s.register,
    refreshUser    : s.refreshUser,
    setUser        : s.setUser,
    isSuperAdmin   : s.isSuperAdmin?.(),
    isVillageAdmin : s.isVillageAdmin?.(),
    isAdmin        : s.isAdmin?.(),
  }));
}


// ────────────────────────────────────────────────────────────────────────────
// useDebounce — debounce a value by N ms
// ────────────────────────────────────────────────────────────────────────────
import { useState } from 'react';

export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}


// ────────────────────────────────────────────────────────────────────────────
// useNotifications — fetch + real-time notifications
// ────────────────────────────────────────────────────────────────────────────
export function useNotifications() {
  const store = useNotifStore();
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) return;
    store.fetchUnreadCount();
  }, [isAuthenticated]);

  // Real-time: listen for new_notification from socket
  useSocketEvent(SOCKET_EVENTS.NEW_NOTIFICATION, (notif) => {
    store.addNotification(notif);
  });

  return store;
}


// ────────────────────────────────────────────────────────────────────────────
// useIntersectionObserver — for infinite scroll
// ────────────────────────────────────────────────────────────────────────────
import { useCallback } from 'react';

export function useIntersectionObserver(onIntersect, options = {}) {
  const observerRef = useRef(null);

  const ref = useCallback((node) => {
    if (observerRef.current) observerRef.current.disconnect();

    if (node) {
      observerRef.current = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) onIntersect(); },
        { threshold: 0.1, ...options }
      );
      observerRef.current.observe(node);
    }
  }, [onIntersect, options]);

  return ref;
}


// ────────────────────────────────────────────────────────────────────────────
// useClickOutside — close dropdowns/modals on outside click
// ────────────────────────────────────────────────────────────────────────────
export function useClickOutside(ref, handler) {
  useEffect(() => {
    const listener = (e) => {
      if (!ref.current || ref.current.contains(e.target)) return;
      handler(e);
    };
    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);
    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler]);
}


// ────────────────────────────────────────────────────────────────────────────
// useLocalStorage — typed localStorage hook
// ────────────────────────────────────────────────────────────────────────────
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      setStoredValue(value);
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      console.warn(`useLocalStorage: failed to set "${key}"`);
    }
  };

  return [storedValue, setValue];
}
