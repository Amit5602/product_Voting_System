import { io } from 'socket.io-client';
import API_BASE_URL from './apiConfig';

const socket = io(API_BASE_URL, {
  withCredentials: true,
  autoConnect: false // Connect only when needed or manually
});

export default socket;
