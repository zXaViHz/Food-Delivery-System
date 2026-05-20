import axiosClient from "./axiosClient.js";

export const restaurantApi = {
  getAll: (params) => axiosClient.get("/restaurants", { params }),
  getById: (id) => axiosClient.get(`/restaurants/${id}`),
  search: (keyword) => axiosClient.get("/restaurants/search", { params: { keyword } }),
  getOwnerRestaurants: () => axiosClient.get("/owner/restaurants"),
  addMenuItem: (restaurantId, payload) => axiosClient.post(`/owner/restaurants/${restaurantId}/menu`, payload),
  updateMenuItem: (restaurantId, menuItemId, payload) =>
    axiosClient.put(`/owner/restaurants/${restaurantId}/menu/${menuItemId}`, payload),
  deleteMenuItem: (restaurantId, menuItemId) =>
    axiosClient.delete(`/owner/restaurants/${restaurantId}/menu/${menuItemId}`),
};
