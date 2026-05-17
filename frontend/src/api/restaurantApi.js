import axiosClient from "./axiosClient.js";

export const restaurantApi = {
  getAll: (params) => axiosClient.get("/restaurants", { params }),
  getById: (id) => axiosClient.get(`/restaurants/${id}`),
  search: (keyword) => axiosClient.get("/restaurants/search", { params: { keyword } }),
};
