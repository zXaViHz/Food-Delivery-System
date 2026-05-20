package com.portfolio.fooddelivery.controller;

import com.portfolio.fooddelivery.dto.response.DashboardAnalyticsDTO;
import com.portfolio.fooddelivery.service.DashboardService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final DashboardService dashboardService;

    public AdminController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/analytics/dashboard")
    public DashboardAnalyticsDTO getRestaurantDashboard(@RequestParam String restaurantId) {
        return dashboardService.getAdminDashboard(restaurantId);
    }
}
