import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:8000/api/";

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("authChange"));
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

// Health & Auth
export const testAPI = () => api.get("auth/test/");
export const registerUser = (data) => api.post("auth/register/", data);
export const loginUser = (data) => api.post("auth/login/", data);
export const fetchCurrentUser = () => api.get("auth/me/");
export const updateProfile = (data) => api.patch("auth/me/", data);
export const changePassword = (data) => api.post("auth/change-password/", data);

// Flights & Seats
export const fetchFlights = () => api.get("auth/flights/");
export const fetchFlightDetail = (id) => api.get(`auth/flights/${id}/`);
export const fetchFlightSeats = (id) => api.get(`auth/flights/${id}/seats/`);
export const validateFlightSeats = (id, data) => api.post(`auth/flights/${id}/seats/validate/`, data);

// Bookings
export const createBooking = (data) => api.post("bookings/", data);
export const fetchMyTrips = () => api.get("bookings/");
export const cancelBooking = (id) => api.post(`bookings/${id}/cancel/`);
export const downloadBookingTicketPDF = (id, inline = false) =>
  api.get(`bookings/${id}/ticket/pdf/${inline ? "?inline=1" : ""}`, {
    responseType: "blob",
  });

// Admin
export const fetchAllUsers = () => api.get("auth/admin/users/");
export const fetchPendingUsers = () => api.get("auth/admin/users/pending/");
export const approveUser = (id, action) => api.post(`auth/admin/users/${id}/approve/`, { action });
export const fetchAdminFlights = () => api.get("auth/admin/flights/");
export const createAdminFlight = (data) => api.post("auth/admin/flights/", data);
export const updateAdminFlightStatus = (id, status) =>
  api.put(`auth/admin/flights/${id}/status/`, { status });
export const deleteAdminFlight = (id) => api.delete(`auth/admin/flights/${id}/`);
export const fetchAdminBookings = () => api.get("auth/admin/bookings/");

// Payment
export const createPaymentIntent = (data) => api.post("auth/payment/create-intent/", data);
export const confirmPayment = (data) => api.post("auth/payment/confirm/", data);
export const getPaymentConfig = () => api.get("auth/payment/config/");

// AI Flight Search & Trip Assistant
export const aiFlightSearch = (query, history = []) =>
  api.post("ai/search/", { query, history });

export default api;
