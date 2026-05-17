import axiosClient from "./axiosClient.js";

export const dashboardApi = {
  getOwnerSummary: (params) => axiosClient.get("/owner/dashboard/summary", { params }),
  getDriverSummary: (params) => axiosClient.get("/driver/dashboard/summary", { params }),
  getAdminSummary: (params) => axiosClient.get("/admin/dashboard/summary", { params }),
};
