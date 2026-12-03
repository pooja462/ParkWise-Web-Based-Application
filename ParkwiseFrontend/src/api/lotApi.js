import api from "./axiosConfig";

export const getAllLots = () => {
  return api.get("/parkinglots");
};

export const getLotById = (id) => {
  return api.get(`/parkinglots/${id}`);
};

export const createLot = (data) => {
  return api.post("/parkinglots", data);
};

export const updateLot = (id, data) => {
  return api.put(`/parkinglots/${id}`, data);
};

export const deleteLot = (id) => {
  return api.delete(`/parkinglots/${id}`);
};