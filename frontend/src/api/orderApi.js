import axiosClient from "./axiosClient.js";

export const orderApi = {
  create: (payload) => axiosClient.post("/orders", payload),
  getMine: () => axiosClient.get("/orders/my"),
  getById: (id) => axiosClient.get(`/orders/${id}`),
};
