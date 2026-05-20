import axiosClient from "./axiosClient.js";

export const dashboardApi = {
  getOwnerDashboard: (restaurantId) =>
    axiosClient.get("/owner/analytics/dashboard", { params: { restaurantId } }),
  getAdminDashboard: (restaurantId) =>
    axiosClient.get("/admin/analytics/dashboard", { params: { restaurantId } }),
  getOwnerSummary: (params) => axiosClient.get("/owner/dashboard/summary", { params }),
  getDriverSummary: (params) => axiosClient.get("/driver/dashboard/summary", { params }),
  getAdminSummary: (params) => axiosClient.get("/admin/dashboard/summary", { params }),
};
