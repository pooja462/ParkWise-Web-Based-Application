import api from "./axiosConfig";

export const loginUser = (data) => {
  return api.post("/auth/login", data);
};

export const registerUser = (data) => {
  return api.post("/users", data);
};

export const getAllOfficers = () => {
  return api.get("/auth/officers");
};

export const createOfficer = (data) => {
  return api.post("/auth/officers", data);
};