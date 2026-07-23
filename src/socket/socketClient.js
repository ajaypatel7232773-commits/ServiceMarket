import { io } from 'socket.io-client';
import { API_BASE } from '../services/api';

let socket;

export const getSocket = () => {
  if (!socket) {
    socket = io(API_BASE, {
      autoConnect: false,
      transports: ['websocket', 'polling'],
    });
  }
  return socket;
};
