/**
 * GramConnect — Socket.io Client Singleton
 *
 * Creates a single socket connection per session.
 * Sends JWT token in handshake for server-side auth.
 * Call connect() once on login, disconnect() on logout.
 */

import { io } from 'socket.io-client';
import { SOCKET_URL, TOKEN_KEY } from '@constants';

let socket = null;

export const connectSocket = () => {
  if (socket?.connected) return socket;

  const token = localStorage.getItem(TOKEN_KEY);

  socket = io(SOCKET_URL, {
    auth          : { token },
    transports    : ['websocket', 'polling'],
    reconnection  : true,
    reconnectionAttempts: 5,
    reconnectionDelay   : 1000,
    reconnectionDelayMax: 5000,
    timeout       : 10000,
  });

  socket.on('connect', () => {
    console.log('[Socket] Connected:', socket.id);
  });

  socket.on('connect_error', (err) => {
    console.warn('[Socket] Connection error:', err.message);
  });

  socket.on('disconnect', (reason) => {
    console.log('[Socket] Disconnected:', reason);
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;

export default { connectSocket, disconnectSocket, getSocket };
