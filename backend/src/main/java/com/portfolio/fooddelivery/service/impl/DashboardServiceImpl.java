package com.portfolio.fooddelivery.service.impl;

import com.portfolio.fooddelivery.dto.response.DailyRevenueDTO;
import com.portfolio.fooddelivery.dto.response.DashboardAnalyticsDTO;
import com.portfolio.fooddelivery.dto.response.RevenueStatsDTO;
import com.portfolio.fooddelivery.exception.ResourceNotFoundException;
import com.portfolio.fooddelivery.exception.UnauthorizedActionException;
import com.portfolio.fooddelivery.model.Restaurant;
import com.portfolio.fooddelivery.model.User;
import com.portfolio.fooddelivery.model.enums.Role;
import com.portfolio.fooddelivery.repository.OrderAnalyticsRepository;
import com.portfolio.fooddelivery.repository.RestaurantRepository;
import com.portfolio.fooddelivery.repository.UserRepository;
import com.portfolio.fooddelivery.service.DashboardService;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DashboardServiceImpl implements DashboardService {

    private static final ZoneId DASHBOARD_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final OrderAnalyticsRepository orderAnalyticsRepository;
    private final RestaurantRepository restaurantRepository;
    private final UserRepository userRepository;

    public DashboardServiceImpl(
            OrderAnalyticsRepository orderAnalyticsRepository,
            RestaurantRepository restaurantRepository,
            UserRepository userRepository
    ) {
        this.orderAnalyticsRepository = orderAnalyticsRepository;
        this.restaurantRepository = restaurantRepository;
        this.userRepository = userRepository;
    }

    @Override
    public DashboardAnalyticsDTO getOwnerDashboard(String restaurantId, String currentOwnerEmail) {
        User owner = userRepository.findByEmail(currentOwnerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + currentOwnerEmail));
        Restaurant restaurant = getRestaurantOrThrow(restaurantId);

        boolean admin = owner.getRoles().contains(Role.ROLE_ADMIN);
        boolean restaurantOwner = owner.getId().equals(restaurant.getOwnerId());

        if (!admin && !restaurantOwner) {
            throw new UnauthorizedActionException("You are not allowed to view this restaurant dashboard");
        }

        return buildDashboard(restaurantId);
    }

    @Override
    public DashboardAnalyticsDTO getAdminDashboard(String restaurantId) {
        getRestaurantOrThrow(restaurantId);
        return buildDashboard(restaurantId);
    }

    private DashboardAnalyticsDTO buildDashboard(String restaurantId) {
        RevenueStatsDTO stats = orderAnalyticsRepository.getRevenueStatsByRestaurantId(restaurantId);
        List<DailyRevenueDTO> dailyRevenue = getLastSevenDaysRevenue(restaurantId);

        return DashboardAnalyticsDTO.builder()
                .stats(stats)
                .dailyRevenue(dailyRevenue)
                .build();
    }

    private List<DailyRevenueDTO> getLastSevenDaysRevenue(String restaurantId) {
        LocalDate today = LocalDate.now(DASHBOARD_ZONE);
        LocalDate startDate = today.minusDays(6);
        Instant from = startDate.atStartOfDay(DASHBOARD_ZONE).toInstant();
        Instant to = today.plusDays(1).atStartOfDay(DASHBOARD_ZONE).minusNanos(1).toInstant();

        Map<String, DailyRevenueDTO> revenueByDate = orderAnalyticsRepository
                .getDailyRevenueByRestaurantId(restaurantId, from, to)
                .stream()
                .collect(Collectors.toMap(DailyRevenueDTO::getDate, item -> item));

        return startDate.datesUntil(today.plusDays(1))
                .map(date -> {
                    String key = date.toString();
                    return revenueByDate.getOrDefault(
                            key,
                            DailyRevenueDTO.builder()
                                    .date(key)
                                    .revenue(0)
                                    .orderCount(0)
                                    .build()
                    );
                })
                .toList();
    }

    private Restaurant getRestaurantOrThrow(String restaurantId) {
        return restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found with id: " + restaurantId));
    }
}
