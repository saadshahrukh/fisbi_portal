import { io } from 'socket.io-client';
import {
  setSocket,
  setConnected,
  setUserId,
  addNotification,
} from '../slices/socketSlice';

const baseURL = process.env.NEXT_PUBLIC_SOCKET_BASE_URL;

export const initializeSocket = (userId) => async (dispatch) => {
  if (!baseURL) {
    console.error("Socket base URL is not defined!");
    return;
  }

  const socket = io(baseURL, {
    transports: ['websocket'],
  });

  socket.on('connect', () => {
    console.log('WebSocket connected');
    dispatch(setSocket(socket));
    dispatch(setConnected(true));
    dispatch(setUserId(userId));

    socket.emit('setUserId', userId);
  });

  socket.on('notification', (notification) => {
    dispatch(addNotification(notification));
  });

  socket.on('privateMessage', (notification) => {
    dispatch(addNotification(notification));
  });

  socket.on('disconnect', () => {
    console.warn('WebSocket disconnected');
    dispatch(setConnected(false));
  });

  socket.on('connect_error', (err) => {
    console.error('WebSocket connection error:', err.message);
  });

  return socket;
};
