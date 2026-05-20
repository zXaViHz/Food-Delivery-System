package com.portfolio.fooddelivery.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RevenueStatsDTO {

    private long totalRevenue;
    private long totalOrders;
    private long totalCancelledOrders;
    private double successRate;
}
