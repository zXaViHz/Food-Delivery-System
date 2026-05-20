package com.portfolio.fooddelivery.mapper;

import com.portfolio.fooddelivery.dto.response.RestaurantResponse;
import com.portfolio.fooddelivery.model.Restaurant;

public final class RestaurantMapper {

    private RestaurantMapper() {
    }

    public static RestaurantResponse toResponse(Restaurant restaurant) {
        return RestaurantResponse.builder()
                .id(restaurant.getId())
                .ownerId(restaurant.getOwnerId())
                .name(restaurant.getName())
                .description(restaurant.getDescription())
                .address(restaurant.getAddress())
                .cuisineType(restaurant.getCuisineType())
                .imageUrl(restaurant.getImageUrl())
                .rating(restaurant.getRating())
                .active(restaurant.isActive())
                .operatingHours(restaurant.getOperatingHours())
                .menu(restaurant.getMenu())
                .build();
    }
}
