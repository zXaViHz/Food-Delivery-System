import axiosClient from "./axiosClient.js";

export const orderApi = {
  create: (payload) => axiosClient.post("/orders", payload),
  getMine: () => axiosClient.get("/orders"),
  getById: (id) => axiosClient.get(`/orders/${id}`),
  getOwnerOrders: () => axiosClient.get("/owner/orders"),
  ownerUpdateStatus: (orderId, status) => axiosClient.patch(`/owner/orders/${orderId}/status`, { status }),
  getDeliveryPool: () => axiosClient.get("/driver/orders/available"),
  driverAcceptOrder: (orderId) => axiosClient.post(`/driver/orders/${orderId}/accept`),
  driverUpdateStatus: (orderId, status) => axiosClient.patch(`/driver/orders/${orderId}/status`, { status }),
};
