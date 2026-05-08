import axios from 'axios';
import { io } from 'socket.io-client';

const API_URL = 'http://localhost:5000/api';
const SOCKET_URL = 'http://localhost:5000';

export const api = axios.create({
  baseURL: API_URL,
});

export const fetchExperts = (params) => api.get('/experts', { params });
export const fetchExpertById = (id) => api.get(`/experts/${id}`);
export const createBooking = (bookingData) => api.post('/bookings', bookingData);
export const fetchMyBookings = (email) => api.get(`/bookings?email=${email}`);

export const socket = io(SOCKET_URL);
