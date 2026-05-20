package com.portfolio.fooddelivery.controller;

import com.portfolio.fooddelivery.dto.response.DashboardAnalyticsDTO;
import com.portfolio.fooddelivery.service.DashboardService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/owner/analytics")
@PreAuthorize("hasRole('OWNER') or hasRole('ADMIN')")
public class OwnerAnalyticsController {

    private final DashboardService dashboardService;

    public OwnerAnalyticsController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/dashboard")
    public DashboardAnalyticsDTO getDashboard(
            @RequestParam String restaurantId,
            Authentication authentication
    ) {
        return dashboardService.getOwnerDashboard(restaurantId, authentication.getName());
    }
}
