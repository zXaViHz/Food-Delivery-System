package com.portfolio.fooddelivery.repository;

import com.portfolio.fooddelivery.dto.response.DailyRevenueDTO;
import com.portfolio.fooddelivery.dto.response.RevenueStatsDTO;

import java.time.Instant;
import java.util.List;

public interface OrderAnalyticsRepository {

    RevenueStatsDTO getRevenueStatsByRestaurantId(String restaurantId);

    List<DailyRevenueDTO> getDailyRevenueByRestaurantId(String restaurantId, Instant from, Instant to);
}
