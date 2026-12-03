
import api from "./axiosConfig";

export const createBooking = (data) => {
  return api.post("/bookings", data);
};

export const getMyBookings = () => {
  return api.get("/bookings/my-bookings");
};

export const getAllBookings = () => {
  return api.get("/bookings");
};

export const cancelBooking = (id) => {
  return api.put(`/bookings/${id}/cancelbooking`);
};

export const checkInBooking = (id) => {
  return api.put(`/bookings/${id}/checkin`);
};

export const checkOutBooking = (id) => {
  return api.put(`/bookings/${id}/checkout`);
};

export const getBookingById = (id) => {
  return api.get(`/bookings/${id}/getbooking`);
};

// Verify QR and check in booking
export const verifyBookingQr = (qrToken) => {
  return api.post("/bookings/verify-qr", { qrToken });
};
