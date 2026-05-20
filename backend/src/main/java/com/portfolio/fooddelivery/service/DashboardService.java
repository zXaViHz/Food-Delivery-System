package com.portfolio.fooddelivery.service;

import com.portfolio.fooddelivery.dto.response.DashboardAnalyticsDTO;

public interface DashboardService {

    DashboardAnalyticsDTO getOwnerDashboard(String restaurantId, String currentOwnerEmail);

    DashboardAnalyticsDTO getAdminDashboard(String restaurantId);
}
