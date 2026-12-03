import api from "./axiosConfig";

export const getAllSlots = () => {
  return api.get("/parkingslots");
};

export const getSlotById = (id) => {
  return api.get(`/parkingslots/${id}`);
};

export const createSlot = (data) => {
  return api.post("/parkingslots", data);
};

export const updateSlot = (id, data) => {
  return api.put(`/parkingslots/${id}`, data);
};

export const deleteSlot = (id) => {
  return api.delete(`/parkingslots/${id}`);
};